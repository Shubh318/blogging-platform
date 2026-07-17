import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { blogService } from '../firebase/blogService';
import { Home, Compass, PlusCircle, Bell, User } from 'lucide-react';

export default function MobileBottomNav({ onOpenLogin }) {
  const { user } = useAuth();
  const location = useLocation();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (user) {
      blogService.getNotifications(user.uid).then(notifs => {
        setUnreadCount(notifs.filter(n => !n.isRead).length);
      });
    } else {
      setUnreadCount(0);
    }
  }, [user, location]);

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <div className="mobile-bottom-nav">
      <Link to="/" className={`mobile-nav-item ${isActive('/') ? 'active' : ''}`}>
        <Home size={20} />
        <span>Home</span>
      </Link>
      
      <Link to="/explore" className={`mobile-nav-item ${isActive('/explore') ? 'active' : ''}`}>
        <Compass size={20} />
        <span>Explore</span>
      </Link>
      
      {user ? (
        <Link to="/write" className={`mobile-nav-item ${isActive('/write') ? 'active' : ''}`}>
          <PlusCircle size={20} />
          <span>Write</span>
        </Link>
      ) : (
        <button 
          onClick={onOpenLogin} 
          className="mobile-nav-item"
          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
        >
          <PlusCircle size={20} />
          <span>Write</span>
        </button>
      )}

      <Link to={user ? "/notifications" : "/"} onClick={user ? undefined : onOpenLogin} className={`mobile-nav-item ${isActive('/notifications') ? 'active' : ''}`} style={{ position: 'relative' }}>
        <Bell size={20} />
        {unreadCount > 0 && (
          <span style={{
            position: 'absolute',
            top: '4px',
            right: '25%',
            backgroundColor: 'var(--danger)',
            color: '#ffffff',
            fontSize: '0.6rem',
            fontWeight: 700,
            borderRadius: '50%',
            width: '14px',
            height: '14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            {unreadCount}
          </span>
        )}
        <span>Alerts</span>
      </Link>

      {user ? (
        <Link to={`/profile/${user.uid}`} className={`mobile-nav-item ${location.pathname.startsWith('/profile') ? 'active' : ''}`}>
          <User size={20} />
          <span>Profile</span>
        </Link>
      ) : (
        <button 
          onClick={onOpenLogin} 
          className="mobile-nav-item" 
          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
        >
          <User size={20} />
          <span>Profile</span>
        </button>
      )}
    </div>
  );
}
