import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { blogService } from '../firebase/blogService';
import { useAuth } from '../hooks/useAuth';
import { 
  Bell, CheckCheck, Eye, Trash2, ArrowLeft, Heart, 
  MessageSquare, ShieldAlert, UserCheck, Inbox 
} from 'lucide-react';

export default function Notifications() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [activeFilter, setActiveFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const fetchNotifs = async () => {
    if (!user) return;
    try {
      const allNotifs = await blogService.getNotifications(user.uid);
      setNotifications(allNotifs);
    } catch (err) {
      console.error("Notifications fetch failure:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifs();
  }, [user]);

  const handleMarkAllRead = async () => {
    try {
      await blogService.markNotificationsAsRead(user.uid);
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.error("Mark read error:", err);
    }
  };

  const handleNotificationClick = async (notif) => {
    // Mark single notification read
    setNotifications(prev => prev.map(n => n.notificationId === notif.notificationId ? { ...n, isRead: true } : n));
    await blogService.markNotificationAsRead(notif.notificationId);

    // Route to destination
    if (notif.type === 'follow') {
      navigate(`/profile/${notif.relatedId}`);
    } else if (notif.relatedId) {
      try {
        const allBlogs = await blogService.getBlogs({ includeAllStatus: true });
        const matchedBlog = allBlogs.find(b => b.blogId === notif.relatedId);
        if (matchedBlog) {
          navigate(`/blog/${matchedBlog.slug}`);
        } else {
          navigate('/dashboard');
        }
      } catch (err) {
        navigate('/dashboard');
      }
    }
  };

  const handleDeleteNotification = async (notificationId, e) => {
    e.stopPropagation();
    try {
      // Clean locally and remove from DB
      const allNotifs = JSON.parse(localStorage.getItem('bv_notifications') || '[]');
      const filtered = allNotifs.filter(n => n.notificationId !== notificationId);
      localStorage.setItem('bv_notifications', JSON.stringify(filtered));
      setNotifications(prev => prev.filter(n => n.notificationId !== notificationId));
    } catch (err) {
      console.error(err);
    }
  };

  const formatTimeAgo = (dateString) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  const getIcon = (type) => {
    switch (type) {
      case 'like':
        return <Heart size={16} style={{ color: 'var(--danger)' }} fill="var(--danger)" />;
      case 'comment':
        return <MessageSquare size={16} style={{ color: 'var(--primary)' }} />;
      case 'follow':
        return <UserCheck size={16} style={{ color: 'var(--accent-purple)' }} />;
      case 'moderation':
        return <ShieldAlert size={16} style={{ color: 'var(--warning)' }} />;
      default:
        return <Bell size={16} style={{ color: 'var(--text-muted)' }} />;
    }
  };

  const filteredNotifications = notifications.filter(notif => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'likes') return notif.type === 'like';
    if (activeFilter === 'comments') return notif.type === 'comment';
    if (activeFilter === 'follows') return notif.type === 'follow';
    if (activeFilter === 'reports') return notif.type === 'moderation' && notif.message.toLowerCase().includes('report');
    if (activeFilter === 'system') return notif.type === 'moderation' && !notif.message.toLowerCase().includes('report');
    return true;
  });

  if (!user) {
    return (
      <div className="container" style={{ padding: '6rem 1.5rem', textAlign: 'center' }}>
        <h2>Session Required</h2>
        <button onClick={() => navigate('/')} className="btn btn-primary">Back Home</button>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem 5rem', maxWidth: '760px' }}>
      
      {/* Header controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <button 
            onClick={() => navigate(-1)} 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.25rem', 
              fontSize: '0.88rem', 
              color: 'var(--text-muted)', 
              cursor: 'pointer', 
              marginBottom: '0.5rem',
              border: 'none',
              background: 'none'
            }} 
            className="title-hover"
          >
            <ArrowLeft size={14} /> Back
          </button>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 900, display: 'flex', alignItems: 'center', gap: '0.75rem', fontFamily: 'var(--font-heading)' }}>
            <Bell size={28} /> Notifications Center
          </h1>
        </div>

        {notifications.some(n => !n.isRead) && (
          <button 
            onClick={handleMarkAllRead} 
            className="btn btn-secondary btn-sm"
            style={{ gap: '0.3rem', fontSize: '0.8rem', borderRadius: '30px', padding: '0.5rem 1rem' }}
          >
            <CheckCheck size={14} /> Mark all read
          </button>
        )}
      </div>

      {/* Filter tab buttons */}
      <div style={{
        display: 'flex',
        gap: '0.5rem',
        overflowX: 'auto',
        paddingBottom: '0.75rem',
        marginBottom: '2rem',
        borderBottom: '1px solid var(--border-color)',
        whiteSpace: 'nowrap'
      }} className="scrollbar-hidden">
        {['all', 'likes', 'comments', 'follows', 'reports', 'system'].map(filter => (
          <button
            key={filter}
            onClick={() => setActiveFilter(filter)}
            style={{
              padding: '0.4rem 1rem',
              borderRadius: '30px',
              border: '1px solid var(--border-color)',
              backgroundColor: activeFilter === filter ? 'var(--primary-light)' : 'var(--bg-secondary)',
              color: activeFilter === filter ? 'var(--primary)' : 'var(--text-secondary)',
              fontWeight: 700,
              fontSize: '0.82rem',
              cursor: 'pointer',
              textTransform: 'capitalize',
              transition: 'background-color 0.2s, color 0.2s'
            }}
          >
            {filter}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '6rem 0', color: 'var(--text-muted)' }}>
          <div style={{ display: 'inline-block', width: '30px', height: '30px', border: '3px solid var(--border-color)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
          <h3 style={{ marginTop: '1.5rem' }}>Fetching updates...</h3>
        </div>
      ) : (
        <div className="glass" style={{ padding: '1.5rem', borderRadius: '18px', border: '1px solid var(--border-color)' }}>
          {filteredNotifications.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {filteredNotifications.map(notif => (
                <div 
                  key={notif.notificationId} 
                  onClick={() => handleNotificationClick(notif)}
                  style={{ 
                    padding: '1rem 1.25rem', 
                    borderRadius: '12px',
                    border: '1px solid var(--border-color)',
                    display: 'flex', 
                    gap: '1rem', 
                    alignItems: 'center',
                    cursor: 'pointer',
                    transition: 'background-color 0.2s',
                    backgroundColor: notif.isRead ? 'transparent' : 'var(--primary-light)'
                  }}
                  className="dropdown-item-hover"
                >
                  {/* Left circular icon container */}
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    width: '32px', 
                    height: '32px', 
                    borderRadius: '50%', 
                    backgroundColor: 'var(--bg-tertiary)',
                    flexShrink: 0
                  }}>
                    {getIcon(notif.type)}
                  </div>
                  
                  {/* Middle text content */}
                  <div style={{ flexGrow: 1, minWidth: 0 }}>
                    <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-primary)', lineHeight: 1.4, fontWeight: notif.isRead ? 400 : 700 }}>
                      {notif.message}
                    </p>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block', marginTop: '0.2rem' }}>
                      {formatTimeAgo(notif.createdAt)}
                    </span>
                  </div>

                  {/* Right read-state dot & delete actions */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 }}>
                    {!notif.isRead && (
                      <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--primary)' }} />
                    )}
                    <button 
                      onClick={(e) => handleDeleteNotification(notif.notificationId, e)}
                      style={{ 
                        background: 'none', 
                        border: 'none', 
                        cursor: 'pointer', 
                        color: 'var(--text-muted)',
                        padding: '0.2rem',
                        display: 'flex'
                      }}
                      className="title-hover-danger"
                      title="Delete notification"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '5rem 2rem' }}>
              <Inbox size={48} style={{ color: 'var(--text-muted)', opacity: 0.4, marginBottom: '1rem' }} />
              <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800 }}>You're all caught up!</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: '0.25rem 0 0 0' }}>
                No notifications found under the "{activeFilter}" filter category.
              </p>
            </div>
          )}
        </div>
      )}

      <style>{`
        .scrollbar-hidden::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hidden {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .dropdown-item-hover:hover {
          background-color: var(--bg-tertiary) !important;
        }
        .title-hover-danger:hover {
          color: var(--danger) !important;
        }
      `}</style>

    </div>
  );
}
