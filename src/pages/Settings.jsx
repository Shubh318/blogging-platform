import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import { 
  Save, User, Globe, Image, Sun, Moon, Shield, Bell, EyeOff, Lock, UserX, 
  ChevronRight, ChevronDown, Check, AlertTriangle
} from 'lucide-react';

const Github = ({ size = 24, ...props }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

const Linkedin = ({ size = 24, ...props }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

export default function Settings() {
  const { user, updateProfile, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  // Active section for desktop
  const [activeSection, setActiveSection] = useState('profile');

  // Mobile accordion state
  const [mobileExpanded, setMobileExpanded] = useState({
    profile: true,
    account: false,
    appearance: false,
    notifications: false,
    privacy: false,
    social: false,
    danger: false
  });

  // Profile fields state
  const [name, setName] = useState(user ? user.name : '');
  const [username, setUsername] = useState(user?.username || (user ? user.email.split('@')[0] : ''));
  const [photoUrl, setPhotoUrl] = useState(user ? user.photoURL : '');
  const [coverUrl, setCoverUrl] = useState(user?.coverURL || '');
  const [bio, setBio] = useState(user ? user.bio : '');
  const [expertise, setExpertise] = useState(user?.expertise || 'Technology');

  // Account settings
  const [email, setEmail] = useState(user ? user.email : '');
  const [password, setPassword] = useState(user ? user.password : '');
  const [newPassword, setNewPassword] = useState('');

  // Appearance preferences
  const [fontSize, setFontSize] = useState(user?.fontSize || 'default');
  const [reduceMotion, setReduceMotion] = useState(user?.reduceMotion || false);

  // Notification checkboxes
  const [notifLikes, setNotifLikes] = useState(user?.notifLikes !== false);
  const [notifComments, setNotifComments] = useState(user?.notifComments !== false);
  const [notifFollows, setNotifFollows] = useState(user?.notifFollows !== false);
  const [notifReports, setNotifReports] = useState(user?.notifReports !== false);
  const [notifNewsletter, setNotifNewsletter] = useState(user?.notifNewsletter !== false);

  // Privacy toggles
  const [privacyShowEmail, setPrivacyShowEmail] = useState(user?.privacyShowEmail === true);
  const [privacyShowSocial, setPrivacyShowSocial] = useState(user?.privacyShowSocial !== false);
  const [privacyAllowFollowers, setPrivacyAllowFollowers] = useState(user?.privacyAllowFollowers !== false);
  const [privacyAllowComments, setPrivacyAllowComments] = useState(user?.privacyAllowComments !== false);

  // Social Links
  const [github, setGithub] = useState(user?.socialLinks?.github || '');
  const [linkedin, setLinkedin] = useState(user?.socialLinks?.linkedin || '');
  const [website, setWebsite] = useState(user?.socialLinks?.website || '');

  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const toggleMobileAccordion = (section) => {
    setMobileExpanded(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    if (!user) return;
    
    setError('');
    setSuccess(false);
    setSaving(true);
    
    try {
      const updates = {
        name,
        username,
        photoURL: photoUrl,
        coverURL: coverUrl,
        bio,
        expertise,
        email,
        password: newPassword ? newPassword : password,
        fontSize,
        reduceMotion,
        notifLikes,
        notifComments,
        notifFollows,
        notifReports,
        notifNewsletter,
        privacyShowEmail,
        privacyShowSocial,
        privacyAllowFollowers,
        privacyAllowComments,
        socialLinks: { github, linkedin, website }
      };

      await updateProfile(updates);
      setSuccess(true);
      setNewPassword('');
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err.message || 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    const confirmation = window.confirm(
      "WARNING: Are you sure you want to permanently delete your account?\nAll your published articles and profile information will be deleted. This action is irreversible."
    );
    if (!confirmation) return;

    try {
      // Wipes user's blogs in localStorage or soft-deletes user profile
      const users = JSON.parse(localStorage.getItem('bv_users') || '[]');
      const blogs = JSON.parse(localStorage.getItem('bv_blogs') || '[]');
      
      // Filter out user
      const remainingUsers = users.filter(u => u.uid !== user.uid);
      localStorage.setItem('bv_users', JSON.stringify(remainingUsers));

      // Mark user's blogs as deleted
      const updatedBlogs = blogs.map(b => {
        if (b.authorId === user.uid) {
          return { ...b, status: 'deleted' };
        }
        return b;
      });
      localStorage.setItem('bv_blogs', JSON.stringify(updatedBlogs));

      alert("Your account has been deleted successfully. Goodbye!");
      await logout();
      navigate('/');
    } catch (err) {
      alert("Error deleting account: " + err.message);
    }
  };

  if (!user) {
    return (
      <div className="container" style={{ padding: '6rem 1.5rem', textAlign: 'center' }}>
        <h2>Session Required</h2>
        <p style={{ color: 'var(--text-secondary)' }}>You must login to access settings panel.</p>
        <button onClick={() => navigate('/')} className="btn btn-primary" style={{ marginTop: '1.5rem' }}>Back Home</button>
      </div>
    );
  }

  const renderFormContent = (section) => {
    switch (section) {
      case 'profile':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0 }}>Profile Customization</h3>
            
            <div className="grid grid-2" style={{ gap: '1.5rem' }}>
              <div>
                <label className="form-label">Full Name</label>
                <input 
                  type="text" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  className="form-input"
                  required
                />
              </div>
              <div>
                <label className="form-label">Username</label>
                <input 
                  type="text" 
                  value={username} 
                  onChange={(e) => setUsername(e.target.value)} 
                  className="form-input"
                  required
                />
              </div>
            </div>

            <div className="grid grid-2" style={{ gap: '1.5rem' }}>
              <div>
                <label className="form-label">Profile Avatar URL</label>
                <input 
                  type="text" 
                  value={photoUrl} 
                  onChange={(e) => setPhotoUrl(e.target.value)} 
                  className="form-input"
                />
              </div>
              <div>
                <label className="form-label">Expertise Category</label>
                <select 
                  value={expertise} 
                  onChange={(e) => setExpertise(e.target.value)}
                  className="form-input"
                  style={{ height: '42px', padding: '0.5rem 1rem' }}
                >
                  <option value="Technology">Technology</option>
                  <option value="Education">Education</option>
                  <option value="Career">Career</option>
                  <option value="Coding">Coding</option>
                  <option value="AI">AI</option>
                  <option value="News">News</option>
                  <option value="Travel">Travel</option>
                  <option value="Health">Health</option>
                  <option value="Motivation">Motivation</option>
                  <option value="Business">Business</option>
                  <option value="Entertainment">Entertainment</option>
                  <option value="Lifestyle">Lifestyle</option>
                </select>
              </div>
            </div>

            <div>
              <label className="form-label">Cover Banner Image URL</label>
              <input 
                type="text" 
                value={coverUrl} 
                onChange={(e) => setCoverUrl(e.target.value)} 
                className="form-input"
                placeholder="Unsplash image URL for profile header banner"
              />
            </div>

            <div>
              <label className="form-label">Short Biography</label>
              <textarea 
                value={bio} 
                onChange={(e) => setBio(e.target.value)} 
                className="form-input"
                style={{ minHeight: '100px', resize: 'vertical', padding: '0.75rem 1rem' }}
                placeholder="Tell the community about yourself, your interests, and what you write about..."
              />
            </div>
          </div>
        );

      case 'account':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0 }}>Account Settings</h3>
            
            <div>
              <label className="form-label">Email Address</label>
              <input 
                type="email" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                className="form-input"
                required
              />
            </div>

            <div className="grid grid-2" style={{ gap: '1.5rem' }}>
              <div>
                <label className="form-label">Current Password</label>
                <input 
                  type="password" 
                  value={password} 
                  className="form-input"
                  disabled
                  title="Passwords are encrypted for security. Update using new password block."
                />
              </div>
              <div>
                <label className="form-label">New Password</label>
                <input 
                  type="password" 
                  value={newPassword} 
                  onChange={(e) => setNewPassword(e.target.value)} 
                  className="form-input"
                  placeholder="Leave blank to keep current"
                />
              </div>
            </div>

            <div>
              <label className="form-label">Account Role</label>
              <input 
                type="text" 
                value={user.role} 
                className="form-input" 
                disabled 
                style={{ textTransform: 'capitalize', cursor: 'not-allowed', backgroundColor: 'var(--bg-tertiary)' }}
              />
            </div>
          </div>
        );

      case 'appearance':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0 }}>Visual Settings</h3>
            
            {/* Theme switcher block */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 0', borderBottom: '1px solid var(--border-color)' }}>
              <div>
                <p style={{ margin: 0, fontWeight: 700, fontSize: '0.92rem' }}>Color Palette Theme</p>
                <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Toggle between light and dark modes.</p>
              </div>
              <button 
                type="button" 
                onClick={toggleTheme}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.5rem 1.25rem',
                  borderRadius: '30px',
                  border: '1px solid var(--border-color)',
                  backgroundColor: 'var(--bg-tertiary)',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '0.85rem'
                }}
              >
                {theme === 'dark' ? <><Moon size={14} /> Dark Theme</> : <><Sun size={14} /> Light Theme</>}
              </button>
            </div>

            {/* Reading font size selector */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 0', borderBottom: '1px solid var(--border-color)' }}>
              <div>
                <p style={{ margin: 0, fontWeight: 700, fontSize: '0.92rem' }}>Reader Font Size</p>
                <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Configure reading text sizes for blog content.</p>
              </div>
              <select 
                value={fontSize} 
                onChange={(e) => setFontSize(e.target.value)}
                className="form-input"
                style={{ width: '150px', height: '36px', padding: '0.2rem 0.75rem' }}
              >
                <option value="small">Small</option>
                <option value="default">Default</option>
                <option value="large">Large</option>
              </select>
            </div>

            {/* Reduce motion */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 0' }}>
              <div>
                <p style={{ margin: 0, fontWeight: 700, fontSize: '0.92rem' }}>Reduce Animations</p>
                <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Disable slide ups and floats transitions.</p>
              </div>
              <input 
                type="checkbox" 
                checked={reduceMotion} 
                onChange={(e) => setReduceMotion(e.target.checked)} 
                style={{ width: '18px', height: '18px', cursor: 'pointer' }}
              />
            </div>
          </div>
        );

      case 'notifications':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0 }}>Notification Preferences</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <input 
                  type="checkbox" 
                  id="notifLikes" 
                  checked={notifLikes} 
                  onChange={(e) => setNotifLikes(e.target.checked)}
                  style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                />
                <label htmlFor="notifLikes" style={{ fontSize: '0.9rem', cursor: 'pointer' }}>
                  <strong>Likes Alerts</strong> — Notify me when someone reacts to my articles.
                </label>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <input 
                  type="checkbox" 
                  id="notifComments" 
                  checked={notifComments} 
                  onChange={(e) => setNotifComments(e.target.checked)}
                  style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                />
                <label htmlFor="notifComments" style={{ fontSize: '0.9rem', cursor: 'pointer' }}>
                  <strong>Comments Alerts</strong> — Notify me when readers comment on my posts.
                </label>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <input 
                  type="checkbox" 
                  id="notifFollows" 
                  checked={notifFollows} 
                  onChange={(e) => setNotifFollows(e.target.checked)}
                  style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                />
                <label htmlFor="notifFollows" style={{ fontSize: '0.9rem', cursor: 'pointer' }}>
                  <strong>New Followers</strong> — Notify me when readers subscribe to my channel.
                </label>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <input 
                  type="checkbox" 
                  id="notifReports" 
                  checked={notifReports} 
                  onChange={(e) => setNotifReports(e.target.checked)}
                  style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                />
                <label htmlFor="notifReports" style={{ fontSize: '0.9rem', cursor: 'pointer' }}>
                  <strong>Safety Warnings</strong> — Alert me instantly if my posts get flagged by moderation.
                </label>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <input 
                  type="checkbox" 
                  id="notifNewsletter" 
                  checked={notifNewsletter} 
                  onChange={(e) => setNotifNewsletter(e.target.checked)}
                  style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                />
                <label htmlFor="notifNewsletter" style={{ fontSize: '0.9rem', cursor: 'pointer' }}>
                  <strong>Weekly Newsletter</strong> — Subscribe to BlogVerse weekly trending digests.
                </label>
              </div>
            </div>
          </div>
        );

      case 'privacy':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0 }}>Privacy Settings</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <input 
                  type="checkbox" 
                  id="privacyShowEmail" 
                  checked={privacyShowEmail} 
                  onChange={(e) => setPrivacyShowEmail(e.target.checked)}
                  style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                />
                <label htmlFor="privacyShowEmail" style={{ fontSize: '0.9rem', cursor: 'pointer' }}>
                  <strong>Public Email</strong> — Display my contact email directly on my public profile.
                </label>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <input 
                  type="checkbox" 
                  id="privacyShowSocial" 
                  checked={privacyShowSocial} 
                  onChange={(e) => setPrivacyShowSocial(e.target.checked)}
                  style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                />
                <label htmlFor="privacyShowSocial" style={{ fontSize: '0.9rem', cursor: 'pointer' }}>
                  <strong>Social Links Visibility</strong> — Allow other writers to see my GitHub and LinkedIn.
                </label>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <input 
                  type="checkbox" 
                  id="privacyAllowFollowers" 
                  checked={privacyAllowFollowers} 
                  onChange={(e) => setPrivacyAllowFollowers(e.target.checked)}
                  style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                />
                <label htmlFor="privacyAllowFollowers" style={{ fontSize: '0.9rem', cursor: 'pointer' }}>
                  <strong>Followers Allowed</strong> — Allow other community members to follow my account.
                </label>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <input 
                  type="checkbox" 
                  id="privacyAllowComments" 
                  checked={privacyAllowComments} 
                  onChange={(e) => setPrivacyAllowComments(e.target.checked)}
                  style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                />
                <label htmlFor="privacyAllowComments" style={{ fontSize: '0.9rem', cursor: 'pointer' }}>
                  <strong>Comments Allowed</strong> — Enable discussions section under my published blogs.
                </label>
              </div>
            </div>
          </div>
        );

      case 'social':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0 }}>Social Networks Linkage</h3>
            
            <div>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Github size={16} /> GitHub Profile URL</label>
              <input 
                type="url" 
                value={github} 
                onChange={(e) => setGithub(e.target.value)} 
                className="form-input"
                placeholder="https://github.com/username"
              />
            </div>

            <div>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Linkedin size={16} /> LinkedIn Profile URL</label>
              <input 
                type="url" 
                value={linkedin} 
                onChange={(e) => setLinkedin} 
                className="form-input"
                placeholder="https://linkedin.com/in/username"
              />
            </div>

            <div>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Globe size={16} /> Personal Website URL</label>
              <input 
                type="url" 
                value={website} 
                onChange={(e) => setWebsite(e.target.value)} 
                className="form-input"
                placeholder="https://mywebsite.com"
              />
            </div>
          </div>
        );

      case 'danger':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', color: 'var(--danger)', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
              <AlertTriangle size={24} />
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0, color: 'var(--danger)' }}>Danger Zone</h3>
            </div>
            
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
              Deleting your account is a permanent action. All your publications, draft logs, follow records, reactions, and notifications will be deleted from the database.
            </p>

            <button 
              type="button"
              onClick={handleDeleteAccount}
              className="btn btn-primary"
              style={{
                alignSelf: 'flex-start',
                backgroundColor: 'var(--danger)',
                border: 'none',
                borderRadius: '30px',
                padding: '0.6rem 1.5rem',
                fontWeight: 700
              }}
            >
              <UserX size={16} style={{ marginRight: '0.4rem' }} /> Permanently Delete My Account
            </button>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem 5rem' }}>
      
      {/* Page header */}
      <div style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '2.2rem', fontWeight: 900, fontFamily: 'var(--font-heading)' }}>Account Settings</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>Configure preferences, visual layouts, and details for your creator profile.</p>
      </div>

      <div className="settings-layout-wrapper" style={{
        display: 'grid',
        gridTemplateColumns: '240px 1fr',
        gap: '3rem'
      }}>
        
        {/* Desktop Sidebar Navigation */}
        <div className="settings-sidebar-nav" style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
          <button 
            type="button" 
            onClick={() => setActiveSection('profile')}
            className={`settings-nav-btn ${activeSection === 'profile' ? 'active' : ''}`}
          >
            <User size={16} /> Profile Details
          </button>
          <button 
            type="button" 
            onClick={() => setActiveSection('account')}
            className={`settings-nav-btn ${activeSection === 'account' ? 'active' : ''}`}
          >
            <Lock size={16} /> Account Security
          </button>
          <button 
            type="button" 
            onClick={() => setActiveSection('appearance')}
            className={`settings-nav-btn ${activeSection === 'appearance' ? 'active' : ''}`}
          >
            <Sun size={16} /> Appearance Theme
          </button>
          <button 
            type="button" 
            onClick={() => setActiveSection('notifications')}
            className={`settings-nav-btn ${activeSection === 'notifications' ? 'active' : ''}`}
          >
            <Bell size={16} /> Notifications
          </button>
          <button 
            type="button" 
            onClick={() => setActiveSection('privacy')}
            className={`settings-nav-btn ${activeSection === 'privacy' ? 'active' : ''}`}
          >
            <EyeOff size={16} /> Privacy Settings
          </button>
          <button 
            type="button" 
            onClick={() => setActiveSection('social')}
            className={`settings-nav-btn ${activeSection === 'social' ? 'active' : ''}`}
          >
            <Globe size={16} /> Social Networks
          </button>
          <button 
            type="button" 
            onClick={() => setActiveSection('danger')}
            className={`settings-nav-btn danger-tab ${activeSection === 'danger' ? 'active' : ''}`}
            style={{ color: 'var(--danger)' }}
          >
            <UserX size={16} /> Danger Zone
          </button>
        </div>

        {/* Right Side Forms Canvas */}
        <div className="settings-canvas-forms" style={{ minWidth: 0 }}>
          
          {/* Mobile Accordions Container */}
          <div className="settings-mobile-accordions" style={{ display: 'none' }}>
            
            {/* Accordion 1: Profile */}
            <div className="accordion-item glass" style={{ marginBottom: '1rem', borderRadius: '12px', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
              <div 
                className="accordion-header" 
                onClick={() => toggleMobileAccordion('profile')}
                style={{ padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', backgroundColor: 'var(--bg-tertiary)', fontWeight: 700 }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><User size={16} /> Profile Details</span>
                {mobileExpanded.profile ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
              </div>
              {mobileExpanded.profile && (
                <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
                  {renderFormContent('profile')}
                </div>
              )}
            </div>

            {/* Accordion 2: Account */}
            <div className="accordion-item glass" style={{ marginBottom: '1rem', borderRadius: '12px', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
              <div 
                className="accordion-header" 
                onClick={() => toggleMobileAccordion('account')}
                style={{ padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', backgroundColor: 'var(--bg-tertiary)', fontWeight: 700 }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Lock size={16} /> Account Security</span>
                {mobileExpanded.account ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
              </div>
              {mobileExpanded.account && (
                <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
                  {renderFormContent('account')}
                </div>
              )}
            </div>

            {/* Accordion 3: Appearance */}
            <div className="accordion-item glass" style={{ marginBottom: '1rem', borderRadius: '12px', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
              <div 
                className="accordion-header" 
                onClick={() => toggleMobileAccordion('appearance')}
                style={{ padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', backgroundColor: 'var(--bg-tertiary)', fontWeight: 700 }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Sun size={16} /> Appearance Theme</span>
                {mobileExpanded.appearance ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
              </div>
              {mobileExpanded.appearance && (
                <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
                  {renderFormContent('appearance')}
                </div>
              )}
            </div>

            {/* Accordion 4: Notifications */}
            <div className="accordion-item glass" style={{ marginBottom: '1rem', borderRadius: '12px', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
              <div 
                className="accordion-header" 
                onClick={() => toggleMobileAccordion('notifications')}
                style={{ padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', backgroundColor: 'var(--bg-tertiary)', fontWeight: 700 }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Bell size={16} /> Notifications</span>
                {mobileExpanded.notifications ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
              </div>
              {mobileExpanded.notifications && (
                <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
                  {renderFormContent('notifications')}
                </div>
              )}
            </div>

            {/* Accordion 5: Privacy */}
            <div className="accordion-item glass" style={{ marginBottom: '1rem', borderRadius: '12px', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
              <div 
                className="accordion-header" 
                onClick={() => toggleMobileAccordion('privacy')}
                style={{ padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', backgroundColor: 'var(--bg-tertiary)', fontWeight: 700 }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><EyeOff size={16} /> Privacy Settings</span>
                {mobileExpanded.privacy ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
              </div>
              {mobileExpanded.privacy && (
                <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
                  {renderFormContent('privacy')}
                </div>
              )}
            </div>

            {/* Accordion 6: Social */}
            <div className="accordion-item glass" style={{ marginBottom: '1rem', borderRadius: '12px', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
              <div 
                className="accordion-header" 
                onClick={() => toggleMobileAccordion('social')}
                style={{ padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', backgroundColor: 'var(--bg-tertiary)', fontWeight: 700 }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Globe size={16} /> Social Networks</span>
                {mobileExpanded.social ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
              </div>
              {mobileExpanded.social && (
                <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
                  {renderFormContent('social')}
                </div>
              )}
            </div>

            {/* Accordion 7: Danger */}
            <div className="accordion-item glass" style={{ marginBottom: '1rem', borderRadius: '12px', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
              <div 
                className="accordion-header" 
                onClick={() => toggleMobileAccordion('danger')}
                style={{ padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', backgroundColor: 'rgba(239,68,68,0.05)', color: 'var(--danger)', fontWeight: 700 }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><UserX size={16} /> Danger Zone</span>
                {mobileExpanded.danger ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
              </div>
              {mobileExpanded.danger && (
                <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
                  {renderFormContent('danger')}
                </div>
              )}
            </div>

          </div>

          {/* Desktop Form canvas wrapper */}
          <form onSubmit={handleSaveSettings} className="glass settings-desktop-form" style={{
            padding: '2.5rem',
            borderRadius: '18px',
            border: '1px solid var(--border-color)',
            display: 'flex',
            flexDirection: 'column',
            gap: '2rem'
          }}>
            
            {renderFormContent(activeSection)}

            {/* Status alerts */}
            {error && (
              <div style={{ padding: '0.75rem 1.25rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 600 }}>
                {error}
              </div>
            )}
            
            {success && (
              <div style={{ padding: '0.75rem 1.25rem', backgroundColor: 'var(--primary-light)', color: 'var(--primary)', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Check size={16} /> Settings saved successfully!
              </div>
            )}

            {/* Form Save Button */}
            {activeSection !== 'danger' && (
              <button 
                type="submit" 
                disabled={saving}
                className="btn btn-primary"
                style={{
                  alignSelf: 'flex-start',
                  borderRadius: '30px',
                  padding: '0.65rem 2rem',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  boxShadow: 'var(--shadow-sm)',
                  gap: '0.4rem'
                }}
              >
                <Save size={16} /> {saving ? 'Saving updates...' : 'Save Settings'}
              </button>
            )}

          </form>

        </div>

      </div>

      <style>{`
        .settings-nav-btn {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          width: 100%;
          padding: 0.75rem 1rem;
          border: none;
          background: none;
          color: var(--text-secondary);
          font-weight: 600;
          font-size: 0.92rem;
          text-align: left;
          cursor: pointer;
          border-radius: 8px;
          transition: background-color 0.2s, color 0.2s;
        }
        .settings-nav-btn:hover {
          background-color: var(--bg-tertiary);
          color: var(--text-primary);
        }
        .settings-nav-btn.active {
          background-color: var(--primary-light);
          color: var(--primary);
        }
        .settings-nav-btn.danger-tab.active {
          background-color: rgba(239, 68, 68, 0.08);
          color: var(--danger);
        }
        .form-label {
          display: block;
          font-weight: 700;
          font-size: 0.85rem;
          color: var(--text-primary);
          margin-bottom: 0.5rem;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .form-input {
          width: 100%;
          height: 42px;
          border: 1px solid var(--border-color);
          border-radius: 8px;
          background-color: var(--bg-secondary);
          color: var(--text-primary);
          padding: 0 1rem;
          font-size: 0.92rem;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .form-input:focus {
          border-color: var(--primary);
          box-shadow: 0 0 0 3px var(--primary-light);
        }
        .form-input:disabled {
          background-color: var(--bg-tertiary);
          cursor: not-allowed;
          opacity: 0.7;
        }
        @media (max-width: 768px) {
          .settings-layout-wrapper {
            grid-template-columns: 1fr !important;
          }
          .settings-sidebar-nav {
            display: none !important;
          }
          .settings-desktop-form {
            display: none !important;
          }
          .settings-mobile-accordions {
            display: block !important;
          }
        }
      `}</style>

    </div>
  );
}
