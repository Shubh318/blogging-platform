import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import { blogService } from '../firebase/blogService';
import { 
  Sun, Moon, Search, User, LogOut, Settings, 
  PlusCircle, Bell, Shield, Menu, X, ChevronDown, BookOpen, 
  Compass, Cpu, GraduationCap, Briefcase, Code, Sparkles, 
  Newspaper, Heart, Flame, TrendingUp, Film, Coffee, Info, BookMarked,
  MessageSquare, UserCheck, ShieldAlert
} from 'lucide-react';

// Category to Icon mapping
const CATEGORY_ICONS = {
  'Technology': <Cpu size={14} />,
  'Education': <GraduationCap size={14} />,
  'Career': <Briefcase size={14} />,
  'Coding': <Code size={14} />,
  'AI': <Sparkles size={14} />,
  'News': <Newspaper size={14} />,
  'Travel': <Compass size={14} />,
  'Health': <Heart size={14} />,
  'Motivation': <Flame size={14} />,
  'Business': <TrendingUp size={14} />,
  'Entertainment': <Film size={14} />,
  'Lifestyle': <Coffee size={14} />
};

export default function Navbar({ onOpenLogin }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [categories, setCategories] = useState([]);

  // Fetch categories on mount
  useEffect(() => {
    blogService.getCategories().then(setCategories);
  }, []);

  // Sync notifications unread count
  useEffect(() => {
    if (user) {
      blogService.getNotifications(user.uid).then(notifs => {
        setNotifications(notifs);
        setUnreadCount(notifs.filter(n => !n.isRead).length);
      });
    } else {
      setNotifications([]);
      setUnreadCount(0);
    }
  }, [user, location]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/blogs?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setMobileMenuOpen(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setDropdownOpen(false);
    setMobileMenuOpen(false);
    navigate('/');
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

  const handleNotificationClick = async (notif) => {
    setNotifications(prev => prev.map(item => item.notificationId === notif.notificationId ? { ...item, isRead: true } : item));
    setUnreadCount(prev => Math.max(0, prev - (notif.isRead ? 0 : 1)));
    
    await blogService.markNotificationAsRead(notif.notificationId);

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

  // Close dropdown on click outside
  useEffect(() => {
    const handleOutsideClick = () => {
      setDropdownOpen(false);
    };
    window.addEventListener('click', handleOutsideClick);
    return () => window.removeEventListener('click', handleOutsideClick);
  }, []);

  return (
    <nav className="navbar glass" style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      width: '100%',
      height: '70px',
      borderBottom: '1px solid var(--border-color)',
      display: 'flex',
      alignItems: 'center'
    }}>
      <div className="container" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%'
      }}>
        
        {/* Brand Logo */}
        <Link to="/" className="navbar-logo" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          fontSize: '1.5rem',
          fontWeight: 800,
          background: 'linear-gradient(135deg, var(--primary), var(--accent))',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          letterSpacing: '-0.5px'
        }}>
          BlogVerse
        </Link>

        {/* Desktop Navigation Links */}
        <div className="nav-links-desktop" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1.5rem'
        }}>
          <Link to="/" style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--text-secondary)' }} className="nav-link-hover">
            Home
          </Link>

          {/* Blogs Dropdown */}
          <div className="nav-item-dropdown" style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
            <Link to="/blogs" style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--text-secondary)' }} className="nav-link-hover">
              Blogs
            </Link>
            <span style={{ color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center' }} className="nav-link-hover">
              <ChevronDown size={14} />
            </span>
            <div className="nav-dropdown" style={{ top: '25px', width: '200px', padding: '0.5rem 0' }}>
              <Link to="/blogs" className="dropdown-item"><BookOpen size={14} /> All Blogs</Link>
              <Link to="/blogs?sortBy=latest" className="dropdown-item"><BookOpen size={14} /> Latest Blogs</Link>
              <Link to="/blogs?sortBy=trending" className="dropdown-item"><BookOpen size={14} /> Trending Blogs</Link>
              <Link to="/blogs?sortBy=views" className="dropdown-item"><BookOpen size={14} /> Most Viewed</Link>
              <Link to="/blogs?sortBy=likes" className="dropdown-item"><BookOpen size={14} /> Most Liked</Link>
              <Link to="/blogs?sortBy=featured" className="dropdown-item"><BookOpen size={14} /> Featured Blogs</Link>
              <Link to="/blogs?sortBy=editor" className="dropdown-item"><BookOpen size={14} /> Editor Picks</Link>
              {user && (
                <>
                  <div style={{ borderTop: '1px solid var(--border-color)', margin: '0.4rem 0' }}></div>
                  <Link to="/dashboard?tab=bookmarks" className="dropdown-item"><BookMarked size={14} /> Saved Blogs</Link>
                  <Link to="/dashboard?tab=history" className="dropdown-item"><BookMarked size={14} /> Reading History</Link>
                </>
              )}
            </div>
          </div>

          <Link to="/explore" style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--text-secondary)' }} className="nav-link-hover">
            Explore
          </Link>

          <Link to="/community" style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--text-secondary)' }} className="nav-link-hover">
            Community
          </Link>

          <Link to="/writers" style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--text-secondary)' }} className="nav-link-hover">
            Writers
          </Link>

          <Link to="/about" style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--text-secondary)' }} className="nav-link-hover">
            About
          </Link>
        </div>

        {/* Desktop Actions (Right Side) */}
        <div className="nav-actions-desktop" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1.25rem'
        }}>
          {/* Search bar inside header */}
          <form onSubmit={handleSearchSubmit} className="search-form" style={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: 'var(--bg-tertiary)',
            borderRadius: '20px',
            padding: '0.4rem 1rem',
            width: '180px',
            position: 'relative'
          }}>
            <Search size={14} className="text-muted" style={{ marginRight: '0.4rem' }} />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                fontSize: '0.8rem',
                color: 'var(--text-primary)',
                border: 'none',
                background: 'none',
                outline: 'none'
              }}
            />
          </form>
          
          {user && (
            <>
              <Link to="/write" style={{
                fontSize: '0.92rem',
                fontWeight: 600,
                color: 'var(--text-secondary)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.3rem'
              }} className="nav-link-hover">
                <PlusCircle size={16} /> Write
              </Link>
              
              <div className="nav-item-dropdown" style={{ position: 'relative' }}>
                <span style={{
                  position: 'relative',
                  color: 'var(--text-secondary)',
                  display: 'flex',
                  alignItems: 'center',
                  cursor: 'pointer'
                }} className="nav-link-hover">
                  <Bell size={18} />
                  {unreadCount > 0 && (
                    <span style={{
                      position: 'absolute',
                      top: '-6px',
                      right: '-6px',
                      backgroundColor: 'var(--danger)',
                      color: '#ffffff',
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      borderRadius: '50%',
                      width: '15px',
                      height: '15px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      {unreadCount}
                    </span>
                  )}
                </span>
                
                {/* Bell Dropdown showing top 5 notifications */}
                <div className="nav-dropdown" style={{ top: '25px', right: 0, width: '300px', padding: '0.5rem 0' }}>
                  <div style={{ padding: '0.5rem 1rem', borderBottom: '1px solid var(--border-color)', fontWeight: 800, fontSize: '0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>Notifications</span>
                    {unreadCount > 0 && (
                      <button 
                        onClick={async (e) => {
                          e.stopPropagation();
                          await blogService.markNotificationsAsRead(user.uid);
                          setNotifications(prev => prev.map(item => ({ ...item, isRead: true })));
                          setUnreadCount(0);
                        }}
                        style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.72rem', fontWeight: 600, cursor: 'pointer' }}
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div style={{ maxHeight: '280px', overflowY: 'auto' }}>
                    {notifications.slice(0, 5).map(n => {
                      let icon = <Bell size={14} style={{ color: 'var(--text-muted)' }} />;
                      if (n.type === 'like') icon = <Heart size={14} style={{ color: 'var(--danger)' }} fill="var(--danger)" />;
                      else if (n.type === 'comment') icon = <MessageSquare size={14} style={{ color: 'var(--primary)' }} />;
                      else if (n.type === 'follow') icon = <UserCheck size={14} style={{ color: 'var(--accent-purple)' }} />;
                      else if (n.type === 'moderation') icon = <ShieldAlert size={14} style={{ color: 'var(--warning)' }} />;

                      return (
                        <div 
                          key={n.notificationId} 
                          onClick={() => handleNotificationClick(n)}
                          style={{
                            padding: '0.75rem 1rem',
                            borderBottom: '1px solid var(--border-color)',
                            fontSize: '0.78rem',
                            backgroundColor: n.isRead ? 'transparent' : 'var(--primary-light)',
                            cursor: 'pointer',
                            display: 'flex',
                            gap: '0.75rem',
                            alignItems: 'flex-start',
                            transition: 'background-color 0.2s'
                          }}
                          className="dropdown-item-hover"
                        >
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: '28px',
                            height: '28px',
                            borderRadius: '50%',
                            backgroundColor: 'var(--bg-tertiary)',
                            flexShrink: 0,
                            marginTop: '2px'
                          }}>
                            {icon}
                          </div>
                          <div style={{ flexGrow: 1, minWidth: 0 }}>
                            <p style={{ margin: 0, color: 'var(--text-primary)', lineHeight: 1.3, fontWeight: n.isRead ? 400 : 600 }}>
                              {n.message}
                            </p>
                            <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', display: 'block', marginTop: '2px' }}>
                              {formatTimeAgo(n.createdAt)}
                            </span>
                          </div>
                          {!n.isRead && (
                            <div style={{
                              width: '6px',
                              height: '6px',
                              borderRadius: '50%',
                              backgroundColor: 'var(--primary)',
                              flexShrink: 0,
                              alignSelf: 'center'
                            }} />
                          )}
                        </div>
                      );
                    })}
                    {notifications.length === 0 && (
                      <div style={{ padding: '2.5rem 1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                        <Bell size={24} style={{ marginBottom: '0.5rem', opacity: 0.5 }} />
                        <p style={{ margin: 0 }}>You're all caught up!</p>
                      </div>
                    )}
                  </div>
                  <Link to="/notifications" className="dropdown-item" style={{ justifyContent: 'center', fontWeight: 700, color: 'var(--primary)', borderTop: '1px solid var(--border-color)', fontSize: '0.8rem', padding: '0.75rem' }}>
                    View All Notifications
                  </Link>
                </div>
              </div>
            </>
          )}

          {/* Theme Toggler */}
          <button onClick={toggleTheme} className="theme-toggle" aria-label="Toggle Theme">
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* Authentication State */}
          {user ? (
            <div style={{ position: 'relative' }} onClick={(e) => e.stopPropagation()}>
              <button 
                onClick={() => setDropdownOpen(!dropdownOpen)} 
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  cursor: 'pointer',
                  padding: '0.25rem 0.5rem',
                  borderRadius: '20px',
                  backgroundColor: 'var(--bg-tertiary)'
                }}
              >
                <img 
                  src={user.photoURL} 
                  alt={user.name} 
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    objectFit: 'cover'
                  }} 
                />
                <ChevronDown size={14} className="text-muted" />
              </button>

              {/* Profile Dropdown */}
              {dropdownOpen && (
                <div className="glass" style={{
                  position: 'absolute',
                  right: 0,
                  top: '40px',
                  width: '220px',
                  borderRadius: '10px',
                  boxShadow: 'var(--shadow-lg)',
                  padding: '0.75rem 0',
                  animation: 'fadeIn 0.2s ease-out',
                  zIndex: 200
                }}>
                  <div style={{
                    padding: '0.5rem 1rem 0.75rem',
                    borderBottom: '1px solid var(--border-color)'
                  }}>
                    <p style={{ fontWeight: 600, fontSize: '0.9rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.name}</p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.email}</p>
                  </div>
                  
                  <Link to={`/profile/${user.uid}`} className="dropdown-item" onClick={() => setDropdownOpen(false)}>
                    <User size={14} /> My Profile
                  </Link>
                  <Link to="/dashboard" className="dropdown-item" onClick={() => setDropdownOpen(false)}>
                    <Settings size={14} /> Dashboard
                  </Link>
                  {user.role === 'admin' && (
                    <Link to="/admin" className="dropdown-item" onClick={() => setDropdownOpen(false)} style={{ color: 'var(--primary)', fontWeight: 600 }}>
                      <Shield size={14} /> Admin Moderation
                    </Link>
                  )}
                  <Link to="/dashboard?tab=bookmarks" className="dropdown-item" onClick={() => setDropdownOpen(false)}>
                    <BookMarked size={14} /> Saved Blogs
                  </Link>
                  <Link to="/settings" className="dropdown-item" onClick={() => setDropdownOpen(false)}>
                    <Settings size={14} /> Settings
                  </Link>
                  <div style={{ borderTop: '1px solid var(--border-color)', margin: '0.5rem 0' }}></div>
                  <button onClick={handleLogout} className="dropdown-item text-danger" style={{ width: '100%', textAlign: 'left', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <LogOut size={14} /> Log Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button onClick={onOpenLogin} className="btn btn-primary btn-sm">
              Sign In
            </button>
          )}
        </div>

        {/* Mobile Navigation Toggle Button */}
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
          style={{ display: 'none', color: 'var(--text-primary)', cursor: 'pointer' }}
          className="menu-toggle-mobile"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="glass" style={{
          position: 'absolute',
          top: '70px',
          left: 0,
          right: 0,
          borderBottom: '1px solid var(--border-color)',
          padding: '1.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
          zIndex: 99
        }}>
          {/* Mobile Search */}
          <form onSubmit={handleSearchSubmit} style={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: 'var(--bg-tertiary)',
            borderRadius: '20px',
            padding: '0.4rem 1rem',
            width: '100%'
          }}>
            <Search size={16} className="text-muted" style={{ marginRight: '0.5rem' }} />
            <input
              type="text"
              placeholder="Search Blogs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                fontSize: '0.85rem',
                color: 'var(--text-primary)',
                border: 'none',
                background: 'none'
              }}
            />
          </form>

          <Link to="/" onClick={() => setMobileMenuOpen(false)} style={{ fontWeight: 600 }}>Home</Link>
          <Link to="/blogs" onClick={() => setMobileMenuOpen(false)} style={{ fontWeight: 600 }}>Blogs Feed</Link>
          <Link to="/explore" onClick={() => setMobileMenuOpen(false)} style={{ fontWeight: 600 }}>Explore</Link>
          <Link to="/community" onClick={() => setMobileMenuOpen(false)} style={{ fontWeight: 600 }}>Community</Link>
          <Link to="/writers" onClick={() => setMobileMenuOpen(false)} style={{ fontWeight: 600 }}>Writers</Link>
          <Link to="/about" onClick={() => setMobileMenuOpen(false)} style={{ fontWeight: 600 }}>About Us</Link>
          
          {user ? (
            <>
              <Link to="/write" onClick={() => setMobileMenuOpen(false)} style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <PlusCircle size={16} /> Write Blog
              </Link>
              <Link to="/notifications" onClick={() => setMobileMenuOpen(false)} style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Bell size={16} /> Notifications ({unreadCount})
              </Link>
              <Link to={`/profile/${user.uid}`} onClick={() => setMobileMenuOpen(false)} style={{ fontWeight: 600 }}>My Profile</Link>
              <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)} style={{ fontWeight: 600 }}>Dashboard</Link>
              {user.role === 'admin' && (
                <Link to="/admin" onClick={() => setMobileMenuOpen(false)} style={{ fontWeight: 600, color: 'var(--primary)' }}>Admin Moderation</Link>
              )}
              <Link to="/settings" onClick={() => setMobileMenuOpen(false)} style={{ fontWeight: 600 }}>Settings</Link>
              <button onClick={handleLogout} className="btn btn-danger btn-sm" style={{ alignSelf: 'flex-start' }}>Log Out</button>
            </>
          ) : (
            <button onClick={() => { onOpenLogin(); setMobileMenuOpen(false); }} className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>
              Sign In
            </button>
          )}
        </div>
      )}
      
      <style>{`
        .nav-link-hover {
          transition: color 0.2s ease;
        }
        .nav-link-hover:hover {
          color: var(--primary) !important;
        }
        .dropdown-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.6rem 1.25rem;
          font-size: 0.88rem;
          color: var(--text-secondary);
          transition: all 0.2s ease;
        }
        .dropdown-item:hover {
          background-color: var(--bg-tertiary);
          color: var(--text-primary);
        }
        @media (max-width: 992px) {
          .nav-links-desktop, .search-form, .nav-actions-desktop {
            display: none !important;
          }
          .menu-toggle-mobile {
            display: block !important;
          }
        }
      `}</style>
    </nav>
  );
}
