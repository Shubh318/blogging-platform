import React from 'react';
import { 
  BarChart2, Users, ShieldAlert, FileText, FolderPlus, FileSpreadsheet, ArrowLeft, MessageSquare, Mail
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AdminSidebar({ activeTab, setActiveTab }) {
  const menuItems = [
    { id: 'overview', label: 'Overview', icon: <BarChart2 size={18} /> },
    { id: 'users', label: 'User Moderation', icon: <Users size={18} /> },
    { id: 'blogs', label: 'Blog Moderation', icon: <FileText size={18} /> },
    { id: 'comments', label: 'Comments Moderation', icon: <MessageSquare size={18} /> },
    { id: 'reports', label: 'Reports Queue', icon: <ShieldAlert size={18} /> },
    { id: 'categories', label: 'Manage Categories', icon: <FolderPlus size={18} /> },
    { id: 'newsletter', label: 'Newsletter list', icon: <Mail size={18} /> },
    { id: 'logs', label: 'System Audit Logs', icon: <FileSpreadsheet size={18} /> }
  ];

  return (
    <aside className="glass" style={{
      width: '260px',
      padding: '2rem 1rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '2rem',
      height: 'fit-content'
    }}>
      <div>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-muted)', marginBottom: '1rem', paddingLeft: '0.75rem' }}>
          Admin Panel
        </h3>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
          {menuItems.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.75rem 1rem',
                borderRadius: '8px',
                width: '100%',
                textAlign: 'left',
                fontWeight: 600,
                fontSize: '0.9rem',
                cursor: 'pointer',
                backgroundColor: activeTab === item.id ? 'var(--primary-light)' : 'transparent',
                color: activeTab === item.id ? 'var(--primary)' : 'var(--text-secondary)',
                transition: 'all 0.2s ease'
              }}
              className="admin-menu-btn"
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>
      </div>

      <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
        <Link to="/dashboard" className="btn btn-secondary btn-sm" style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
          <ArrowLeft size={14} /> Back to Dashboard
        </Link>
      </div>

      <style>{`
        .admin-menu-btn:hover {
          background-color: var(--bg-tertiary);
          color: var(--text-primary);
        }
      `}</style>
    </aside>
  );
}
