import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { blogService } from '../firebase/blogService';
import { useAuth } from '../hooks/useAuth';
import AdminSidebar from '../components/AdminSidebar';
import { 
  Users, FileText, Heart, MessageSquare, ShieldAlert, FileSpreadsheet, 
  Check, X, Eye, ShieldCheck, Ban, Trash2, FolderPlus, HelpCircle, Mail, Clock
} from 'lucide-react';

export default function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [activeTab, setActiveTab] = useState('overview');

  // Database Data States
  const [analytics, setAnalytics] = useState({ 
    users: 0, blogs: 0, likes: 0, comments: 0, reports: 0,
    blockedUsers: 0, hiddenBlogs: 0, subscribers: 0
  });
  const [users, setUsers] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [reports, setReports] = useState([]);
  const [logs, setLogs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [comments, setComments] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Category Form State
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('Cpu');

  // Moderation Modal State
  const [modModalOpen, setModModalOpen] = useState(false);
  const [modTargetType, setModTargetType] = useState('blog'); // 'blog' | 'comment' | 'user'
  const [modTargetId, setModTargetId] = useState('');
  const [modActionType, setModActionType] = useState('hide'); // 'hide' | 'delete' | 'warn' | 'dismiss' | 'block_user'
  const [modReportId, setModReportId] = useState(null); // Optional report ID if triggered from reports tab
  const [adminNote, setAdminNote] = useState('');
  const [modSubmitting, setModSubmitting] = useState(false);

  // Fetch all admin data
  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [allUsers, allBlogs, allReports, allLogs, allCats] = await Promise.all([
        blogService.getUsers(),
        blogService.getBlogs({ includeAllStatus: true }),
        blogService.getReports(),
        blogService.getAdminLogs(),
        blogService.getCategories()
      ]);

      // Fetch comments & newsletter subs from localStorage
      const allComments = JSON.parse(localStorage.getItem('bv_comments') || '[]');
      const allSubs = JSON.parse(localStorage.getItem('bv_newsletter_subscribers') || '[]');

      setUsers(allUsers);
      setBlogs(allBlogs);
      setReports(allReports);
      setLogs(allLogs);
      setCategories(allCats);
      setComments(allComments);
      setSubscribers(allSubs);

      // KPI sums
      const totalLikes = allBlogs.reduce((acc, b) => acc + (b.likesCount || 0), 0);
      const activeReports = allReports.filter(r => r.status === 'pending').length;
      const blockedCount = allUsers.filter(u => u.status === 'blocked').length;
      const hiddenCount = allBlogs.filter(b => b.status === 'hidden').length;
      
      setAnalytics({
        users: allUsers.length,
        blogs: allBlogs.filter(b => b.status === 'published' || b.status === 'reported').length,
        likes: totalLikes,
        comments: allComments.filter(c => c.status === 'active').length,
        reports: activeReports,
        blockedUsers: blockedCount,
        hiddenBlogs: hiddenCount,
        subscribers: allSubs.length
      });
    } catch (err) {
      console.error("Admin data load failure:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.role === 'admin') {
      loadAdminData();
    }
  }, [user]);

  // Open moderation note modal
  const openModModal = (targetType, targetId, actionType, reportId = null) => {
    setModTargetType(targetType);
    setModTargetId(targetId);
    setModActionType(actionType);
    setModReportId(reportId);
    setAdminNote('');
    setModModalOpen(true);
  };

  // Submit moderation action
  const handleModSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;
    setModSubmitting(true);
    
    try {
      let reportIdToUse = modReportId;
      
      // If action is taken directly on content without an existing report, we generate a fake report to resolve
      if (!reportIdToUse) {
        const reports = JSON.parse(localStorage.getItem('bv_reports') || '[]');
        const newReport = {
          reportId: `rep-gen-${Math.random().toString(36).substring(2, 6)}`,
          targetType: modTargetType,
          targetId: modTargetId,
          reporterId: user.uid,
          reason: 'moderation_action',
          description: `Direct action taken by admin: ${modActionType}`,
          status: 'pending',
          createdAt: new Date().toISOString(),
          reviewedBy: null,
          reviewedAt: null
        };
        reports.push(newReport);
        localStorage.setItem('bv_reports', JSON.stringify(reports));
        reportIdToUse = newReport.reportId;
      }

      // Execute moderation logic
      await blogService.handleReportAction(reportIdToUse, modActionType, user.uid, adminNote);
      
      setModModalOpen(false);
      loadAdminData();
    } catch (err) {
      alert("Moderation failed: " + err.message);
    } finally {
      setModSubmitting(false);
    }
  };

  // Handle User Status toggle
  const handleToggleUser = async (uid, currentStatus) => {
    const nextStatus = currentStatus === 'blocked' ? 'active' : 'blocked';
    if (window.confirm(`Are you sure you want to change user status to ${nextStatus}?`)) {
      try {
        await blogService.toggleUserStatus(uid, nextStatus, user.uid);
        await loadAdminData();
      } catch (err) {
        alert(err.message);
      }
    }
  };

  // Create new Category
  const handleAddCategorySubmit = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    try {
      await blogService.addCategory(newCatName.trim(), newCatDesc.trim(), newCatIcon, user.uid);
      setNewCatName('');
      setNewCatDesc('');
      loadAdminData();
    } catch (err) {
      alert(err.message);
    }
  };

  // Delete Category
  const handleToggleCategoryActive = (categoryId, currentActive) => {
    const categories = JSON.parse(localStorage.getItem('bv_categories') || '[]');
    const idx = categories.findIndex(c => c.categoryId === categoryId);
    if (idx !== -1) {
      categories[idx].isActive = !currentActive;
      localStorage.setItem('bv_categories', JSON.stringify(categories));
      loadAdminData();
    }
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="container" style={{ padding: '6rem 1.5rem', textAlign: 'center' }}>
        <h2 className="text-danger">Access Denied</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Administrator rights are required to view this panel.</p>
        <button onClick={() => navigate('/')} className="btn btn-primary" style={{ marginTop: '1.5rem' }}>Back Home</button>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem 5rem' }}>
      
      <div style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '2.2rem', fontWeight: 900, fontFamily: 'var(--font-heading)' }}>Platform Administration</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Review flagged articles, manage category directories, and inspect audit activity logs.</p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '260px 1fr',
        gap: '2.5rem'
      }} className="admin-grid-layout">
        
        {/* Sidebar */}
        <AdminSidebar activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Content canvas */}
        <div style={{ minWidth: 0 }}>
          
          {loading ? (
            <div style={{ textAlign: 'center', padding: '6rem 0' }}>
              <div style={{ display: 'inline-block', width: '30px', height: '30px', border: '3px solid var(--border-color)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
              <h3 style={{ marginTop: '1.5rem', color: 'var(--text-secondary)' }}>Syncing console data...</h3>
            </div>
          ) : (
            <div>
              
              {/* TAB 1: OVERVIEW */}
              {activeTab === 'overview' && (
                <div>
                  <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '1.5rem', fontFamily: 'var(--font-heading)' }}>System Overview</h2>
                  
                  {/* KPI Grid */}
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                    gap: '1.25rem',
                    marginBottom: '2.5rem'
                  }}>
                    <div className="glass" style={{ padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                      <p style={{ margin: 0, fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Total Creators</p>
                      <h3 style={{ margin: '0.25rem 0 0 0', fontSize: '1.75rem', fontWeight: 900, color: 'var(--primary)' }}>{analytics.users}</h3>
                    </div>
                    <div className="glass" style={{ padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                      <p style={{ margin: 0, fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Active Blogs</p>
                      <h3 style={{ margin: '0.25rem 0 0 0', fontSize: '1.75rem', fontWeight: 900, color: 'var(--primary)' }}>{analytics.blogs}</h3>
                    </div>
                    <div className="glass" style={{ padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                      <p style={{ margin: 0, fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Unresolved Flags</p>
                      <h3 style={{ margin: '0.25rem 0 0 0', fontSize: '1.75rem', fontWeight: 900, color: 'var(--danger)' }}>{analytics.reports}</h3>
                    </div>
                    <div className="glass" style={{ padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                      <p style={{ margin: 0, fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Blocked Accounts</p>
                      <h3 style={{ margin: '0.25rem 0 0 0', fontSize: '1.75rem', fontWeight: 900, color: 'var(--text-secondary)' }}>{analytics.blockedUsers}</h3>
                    </div>
                    <div className="glass" style={{ padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                      <p style={{ margin: 0, fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Hidden Articles</p>
                      <h3 style={{ margin: '0.25rem 0 0 0', fontSize: '1.75rem', fontWeight: 900, color: 'var(--text-muted)' }}>{analytics.hiddenBlogs}</h3>
                    </div>
                    <div className="glass" style={{ padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                      <p style={{ margin: 0, fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Newsletter Subs</p>
                      <h3 style={{ margin: '0.25rem 0 0 0', fontSize: '1.75rem', fontWeight: 900, color: 'var(--accent)' }}>{analytics.subscribers}</h3>
                    </div>
                  </div>

                  {/* Quick System Action and status */}
                  <div className="glass" style={{ padding: '1.75rem', borderRadius: '16px', border: '1px solid var(--border-color)', marginBottom: '2.5rem' }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0 0 0.5rem 0' }}>Moderation Engine Status</h3>
                    <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                      Direct publishing flows are active. Flagged reports queue stands at **{analytics.reports} pending flags**. Inappropriate keyword filter is initialized and working before database saves.
                    </p>
                  </div>
                </div>
              )}

              {/* TAB 2: USER MODERATION */}
              {activeTab === 'users' && (
                <div>
                  <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '1.5rem', fontFamily: 'var(--font-heading)' }}>User Accounts Management</h2>
                  
                  <div style={{ overflowX: 'auto' }}>
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Creator Name</th>
                          <th>Email Address</th>
                          <th>Role</th>
                          <th>Joined Date</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map(u => (
                          <tr key={u.uid}>
                            <td style={{ fontWeight: 700 }}>{u.name}</td>
                            <td>{u.email}</td>
                            <td style={{ textTransform: 'capitalize' }}>{u.role}</td>
                            <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                            <td>
                              <span className="badge" style={{ 
                                backgroundColor: u.status === 'blocked' ? 'rgba(239, 68, 68, 0.1)' : 'var(--primary-light)',
                                color: u.status === 'blocked' ? 'var(--danger)' : 'var(--primary)',
                                fontSize: '0.7rem'
                              }}>
                                {u.status || 'active'}
                              </span>
                            </td>
                            <td>
                              {u.role !== 'admin' ? (
                                <button
                                  onClick={() => handleToggleUser(u.uid, u.status)}
                                  className="btn btn-secondary btn-sm"
                                  style={{ color: u.status === 'blocked' ? 'var(--primary)' : 'var(--danger)', borderRadius: '20px' }}
                                >
                                  {u.status === 'blocked' ? <ShieldCheck size={12} style={{ marginRight: '0.2rem' }} /> : <Ban size={12} style={{ marginRight: '0.2rem' }} />}
                                  {u.status === 'blocked' ? 'Unblock' : 'Block'}
                                </button>
                              ) : (
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Protected</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 3: BLOG MODERATION */}
              {activeTab === 'blogs' && (
                <div>
                  <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '1.5rem', fontFamily: 'var(--font-heading)' }}>Blogs Catalog</h2>
                  
                  <div style={{ overflowX: 'auto' }}>
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Article Title</th>
                          <th>Category</th>
                          <th>Author</th>
                          <th>Views</th>
                          <th>Likes</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {blogs.map(b => (
                          <tr key={b.blogId}>
                            <td style={{ fontWeight: 700, maxWidth: '240px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              <a href={`/blog/${b.slug}`} target="_blank" rel="noreferrer" style={{ color: 'inherit' }} className="title-hover">{b.title}</a>
                            </td>
                            <td>{b.category}</td>
                            <td>{b.author?.name || 'Unknown'}</td>
                            <td>{b.viewsCount || 0}</td>
                            <td>{b.likesCount || 0}</td>
                            <td>
                              <span className="badge" style={{ 
                                backgroundColor: b.status === 'hidden' ? 'rgba(239, 68, 68, 0.1)' : (b.status === 'draft' ? 'var(--bg-tertiary)' : 'var(--primary-light)'),
                                color: b.status === 'hidden' ? 'var(--danger)' : (b.status === 'draft' ? 'var(--text-muted)' : 'var(--primary)'),
                                fontSize: '0.7rem'
                              }}>
                                {b.status}
                              </span>
                            </td>
                            <td>
                              <div style={{ display: 'flex', gap: '0.3rem' }}>
                                {b.status !== 'deleted' && (
                                  <button
                                    onClick={() => openModModal('blog', b.blogId, b.status === 'hidden' ? 'dismiss' : 'hide')}
                                    className="btn btn-secondary btn-sm"
                                    style={{ borderRadius: '20px' }}
                                  >
                                    {b.status === 'hidden' ? 'Show' : 'Hide'}
                                  </button>
                                )}
                                <button
                                  onClick={() => openModModal('blog', b.blogId, 'delete')}
                                  className="btn btn-secondary btn-sm"
                                  style={{ borderRadius: '20px', color: 'var(--danger)' }}
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 4: COMMENTS MODERATION */}
              {activeTab === 'comments' && (
                <div>
                  <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '1.5rem', fontFamily: 'var(--font-heading)' }}>Comments Directory</h2>
                  
                  <div style={{ overflowX: 'auto' }}>
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Comment Text</th>
                          <th>Blog ID</th>
                          <th>User ID</th>
                          <th>Date</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {comments.filter(c => c.status !== 'deleted').map(c => (
                          <tr key={c.commentId}>
                            <td style={{ maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontStyle: 'italic' }}>
                              "{c.text}"
                            </td>
                            <td>{c.blogId}</td>
                            <td>{c.userId}</td>
                            <td>{new Date(c.createdAt).toLocaleDateString()}</td>
                            <td>
                              <span className="badge" style={{ 
                                backgroundColor: c.status === 'hidden' ? 'rgba(239, 68, 68, 0.1)' : 'var(--primary-light)',
                                color: c.status === 'hidden' ? 'var(--danger)' : 'var(--primary)',
                                fontSize: '0.7rem'
                              }}>
                                {c.status}
                              </span>
                            </td>
                            <td>
                              <div style={{ display: 'flex', gap: '0.3rem' }}>
                                <button
                                  onClick={() => openModModal('comment', c.commentId, c.status === 'hidden' ? 'dismiss' : 'hide')}
                                  className="btn btn-secondary btn-sm"
                                  style={{ borderRadius: '20px' }}
                                >
                                  {c.status === 'hidden' ? 'Unhide' : 'Hide'}
                                </button>
                                <button
                                  onClick={() => openModModal('comment', c.commentId, 'delete')}
                                  className="btn btn-secondary btn-sm"
                                  style={{ borderRadius: '20px', color: 'var(--danger)' }}
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 5: REPORTS QUEUE */}
              {activeTab === 'reports' && (
                <div>
                  <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '1.5rem', fontFamily: 'var(--font-heading)' }}>Moderation Reports Queue</h2>
                  
                  {reports.filter(r => r.status === 'pending').length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      {reports.filter(r => r.status === 'pending').map(rep => (
                        <div 
                          key={rep.reportId} 
                          className="glass" 
                          style={{ 
                            padding: '1.5rem', 
                            borderRadius: '12px', 
                            border: '1px solid var(--border-color)',
                            borderLeft: '4px solid var(--danger)'
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--danger)', textTransform: 'uppercase' }}>
                              FLAGGED: {rep.targetType.toUpperCase()}
                            </span>
                            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                              Submitted {new Date(rep.createdAt).toLocaleDateString()}
                            </span>
                          </div>

                          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0.4rem 0' }}>
                            Content: <span style={{ color: 'var(--text-primary)' }}>"{rep.targetTitle || 'No Title'}"</span>
                          </h3>
                          <p style={{ margin: '0.2rem 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                            <strong>Flag Reason:</strong> <span style={{ textTransform: 'capitalize' }}>{rep.reason}</span>
                          </p>
                          <p style={{ margin: '0.2rem 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                            <strong>Reporter description:</strong> "{rep.description || 'No comment left.'}"
                          </p>
                          
                          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.25rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem', justifyContent: 'flex-end' }}>
                            <button
                              onClick={() => openModModal(rep.targetType, rep.targetId, 'dismiss', rep.reportId)}
                              className="btn btn-secondary btn-sm"
                              style={{ borderRadius: '20px', padding: '0.4rem 1rem' }}
                            >
                              Dismiss Flag
                            </button>
                            <button
                              onClick={() => openModModal(rep.targetType, rep.targetId, 'hide', rep.reportId)}
                              className="btn btn-secondary btn-sm"
                              style={{ borderRadius: '20px', padding: '0.4rem 1rem' }}
                            >
                              Hide Content
                            </button>
                            <button
                              onClick={() => openModModal(rep.targetType, rep.targetId, 'delete', rep.reportId)}
                              className="btn btn-secondary btn-sm"
                              style={{ borderRadius: '20px', padding: '0.4rem 1rem', color: 'var(--danger)' }}
                            >
                              Delete Content
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ textAlign: 'center', padding: '4rem 1rem', background: 'var(--bg-secondary)', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
                      <Check size={32} style={{ color: 'var(--success)', marginBottom: '0.75rem' }} />
                      <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Moderation Queue Empty</h3>
                      <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Community is fully clean today! No pending user reports.</p>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 6: CATEGORIES */}
              {activeTab === 'categories' && (
                <div>
                  <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '1.5rem', fontFamily: 'var(--font-heading)' }}>Topic Directories</h2>
                  
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1.2fr 2fr',
                    gap: '2.5rem'
                  }} className="admin-categories-split">
                    
                    {/* Add Category Form */}
                    <form onSubmit={handleAddCategorySubmit} className="glass" style={{ padding: '1.5rem', borderRadius: '14px', border: '1px solid var(--border-color)', height: 'fit-content' }}>
                      <h3 style={{ fontSize: '1rem', fontWeight: 800, margin: '0 0 1.25rem 0' }}>Add New Topic</h3>
                      
                      <div style={{ marginBottom: '1rem' }}>
                        <label className="form-label" style={{ fontSize: '0.75rem' }}>Category Name</label>
                        <input 
                          type="text" 
                          value={newCatName} 
                          onChange={(e) => setNewCatName(e.target.value)} 
                          className="form-input" 
                          placeholder="e.g. Finance"
                          required
                        />
                      </div>

                      <div style={{ marginBottom: '1.25rem' }}>
                        <label className="form-label" style={{ fontSize: '0.75rem' }}>Description</label>
                        <textarea 
                          value={newCatDesc} 
                          onChange={(e) => setNewCatDesc(e.target.value)} 
                          className="form-input" 
                          style={{ minHeight: '80px', resize: 'vertical', padding: '0.5rem 0.75rem' }}
                          placeholder="Short summary of the topic..."
                          required
                        />
                      </div>

                      <button type="submit" className="btn btn-primary btn-sm" style={{ width: '100%', gap: '0.3rem', borderRadius: '30px', padding: '0.5rem' }}>
                        <FolderPlus size={14} /> Add Category
                      </button>
                    </form>

                    {/* Categories Table list */}
                    <div>
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th>Category</th>
                            <th>Description</th>
                            <th>Status</th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {categories.map(c => (
                            <tr key={c.categoryId}>
                              <td style={{ fontWeight: 700 }}>{c.name}</td>
                              <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', maxWidth: '180px', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{c.description}</td>
                              <td>
                                <span className="badge" style={{ 
                                  backgroundColor: c.isActive ? 'var(--primary-light)' : 'var(--bg-tertiary)',
                                  color: c.isActive ? 'var(--primary)' : 'var(--text-muted)',
                                  fontSize: '0.68rem'
                                }}>
                                  {c.isActive ? 'active' : 'inactive'}
                                </span>
                              </td>
                              <td>
                                <button
                                  type="button"
                                  onClick={() => handleToggleCategoryActive(c.categoryId, c.isActive)}
                                  className="btn btn-secondary btn-sm"
                                  style={{ borderRadius: '20px' }}
                                >
                                  {c.isActive ? 'Deactivate' : 'Activate'}
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 7: NEWSLETTER SUBSCRIBERS */}
              {activeTab === 'newsletter' && (
                <div>
                  <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '1.5rem', fontFamily: 'var(--font-heading)' }}>Newsletter Subscribers list</h2>
                  
                  {subscribers.length > 0 ? (
                    <div style={{ overflowX: 'auto' }}>
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th>Email Address</th>
                            <th>Subscribed On</th>
                          </tr>
                        </thead>
                        <tbody>
                          {subscribers.map((sub, idx) => (
                            <tr key={idx}>
                              <td style={{ fontWeight: 700 }}>{sub.email}</td>
                              <td>{new Date(sub.subscribedAt).toLocaleDateString()} at {new Date(sub.subscribedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div style={{ textAlign: 'center', padding: '4rem 1rem', background: 'var(--bg-secondary)', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
                      <Mail size={32} style={{ opacity: 0.5, marginBottom: '0.75rem' }} />
                      <h3 style={{ margin: 0, fontSize: '1.1rem' }}>No newsletter subscribers</h3>
                      <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Users can subscribe to newsletter forms in home and footer widgets.</p>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 8: AUDIT LOGS */}
              {activeTab === 'logs' && (
                <div>
                  <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '1.5rem', fontFamily: 'var(--font-heading)' }}>System Moderation Audit Logs</h2>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {logs.map(log => (
                      <div 
                        key={log.logId} 
                        className="glass" 
                        style={{ 
                          padding: '1rem 1.25rem', 
                          borderRadius: '10px', 
                          border: '1px solid var(--border-color)',
                          fontSize: '0.85rem',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '1rem'
                        }}
                      >
                        <div>
                          <p style={{ margin: 0, fontWeight: 700, color: 'var(--text-primary)' }}>
                            {log.note}
                          </p>
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.25rem' }}>
                            <Clock size={12} /> {new Date(log.createdAt).toLocaleString()} · Admin ID: {log.adminId}
                          </span>
                        </div>
                        <span className="badge" style={{ textTransform: 'uppercase', backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)', fontSize: '0.68rem', fontWeight: 800 }}>
                          {log.action}
                        </span>
                      </div>
                    ))}
                    {logs.length === 0 && (
                      <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>No moderation actions logged yet.</p>
                    )}
                  </div>
                </div>
              )}

            </div>
          )}

        </div>

      </div>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* MODERATION ACTION MODAL                                */}
      {/* ═══════════════════════════════════════════════════════ */}
      {modModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(7, 20, 46, 0.45)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '1rem'
        }} onClick={() => setModModalOpen(false)}>
          
          <form 
            onSubmit={handleModSubmit}
            className="glass" 
            style={{
              width: '100%',
              maxWidth: '460px',
              padding: '2rem',
              borderRadius: '16px',
              border: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-secondary)',
              boxShadow: 'var(--shadow-xl)',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.25rem'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, textTransform: 'capitalize', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <ShieldAlert size={18} className="text-primary" /> Moderation Action: {modActionType}
              </h3>
              <button 
                type="button" 
                onClick={() => setModModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                <X size={18} />
              </button>
            </div>

            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
              Provide administrative notes detailing the rationale for taking this moderation action. A warning message and note will be delivered to the content author.
            </p>

            <div>
              <label className="form-label" style={{ fontSize: '0.75rem' }}>Moderator Notes</label>
              <textarea 
                value={adminNote}
                onChange={(e) => setAdminNote(e.target.value)}
                className="form-input"
                style={{ minHeight: '100px', resize: 'vertical', padding: '0.6rem 0.75rem', fontSize: '0.88rem' }}
                placeholder="Reason: content violates safety policies..."
                required
              />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
              <button 
                type="button" 
                onClick={() => setModModalOpen(false)} 
                className="btn btn-secondary btn-sm"
                style={{ borderRadius: '30px', padding: '0.5rem 1.25rem' }}
              >
                Cancel
              </button>
              
              <button 
                type="submit" 
                disabled={modSubmitting}
                className="btn btn-primary btn-sm"
                style={{ 
                  borderRadius: '30px', 
                  padding: '0.5rem 1.5rem', 
                  backgroundColor: modActionType === 'dismiss' ? 'var(--success)' : 'var(--primary)'
                }}
              >
                {modSubmitting ? 'Submitting...' : 'Confirm Action'}
              </button>
            </div>

          </form>

        </div>
      )}

      <style>{`
        .admin-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
          font-size: 0.88rem;
          margin-bottom: 1.5rem;
        }
        .admin-table th {
          font-weight: 700;
          color: var(--text-muted);
          border-bottom: 2px solid var(--border-color);
          padding: 0.75rem 1rem;
          text-transform: uppercase;
          font-size: 0.72rem;
          letter-spacing: 0.5px;
        }
        .admin-table td {
          padding: 0.9rem 1rem;
          border-bottom: 1px solid var(--border-color);
          color: var(--text-primary);
        }
        .admin-table tr:hover td {
          background-color: var(--bg-tertiary);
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
        }
        .form-input:focus {
          border-color: var(--primary);
        }
        @media (max-width: 992px) {
          .admin-grid-layout {
            grid-template-columns: 1fr !important;
          }
          .admin-categories-split {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>

    </div>
  );
}
