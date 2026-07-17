import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { blogService } from '../firebase/blogService';
import { useAuth } from '../hooks/useAuth';
import { 
  FileText, Heart, Eye, MessageSquare, PlusCircle, 
  Settings, User, Lock, Edit3, Trash2, Bell, CheckCheck, ShieldAlert, BookMarked, History,
  TrendingUp, BarChart2, Calendar, HelpCircle, ArrowRight, Activity, Clock
} from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Navigation Tab State: 'overview', 'articles', 'drafts', 'bookmarks', 'reports', 'activity'
  const [activeTab, setActiveTab] = useState('overview');

  const [myBlogs, setMyBlogs] = useState([]);
  const [draftBlogs, setDraftBlogs] = useState([]);
  const [savedBlogs, setSavedBlogs] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [userActivity, setUserActivity] = useState([]);
  const [userReports, setUserReports] = useState([]);
  const [stats, setStats] = useState({ blogs: 0, published: 0, drafts: 0, likes: 0, views: 0, comments: 0, followers: 0 });
  const [loading, setLoading] = useState(true);

  // Sync tab with URL query parameter on mount/change
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tab = params.get('tab');
    if (['overview', 'articles', 'drafts', 'bookmarks', 'reports', 'activity'].includes(tab)) {
      setActiveTab(tab);
    } else {
      setActiveTab('overview');
    }
  }, [location]);

  // Load Dashboard Data
  const loadData = async () => {
    if (!user) return;
    try {
      const [blogs, saved, notifs, activity, reports] = await Promise.all([
        blogService.getBlogs({ authorId: user.uid, includeAllStatus: true }),
        blogService.getSavedBlogs(user.uid),
        blogService.getNotifications(user.uid),
        blogService.getUserActivity(user.uid),
        blogService.getReportsForUser(user.uid)
      ]);

      const publishedList = blogs.filter(b => b.status === 'published' || b.status === 'reported' || b.status === 'hidden');
      const draftsList = blogs.filter(b => b.status === 'draft');
      setMyBlogs(publishedList);
      setDraftBlogs(draftsList);
      setSavedBlogs(saved);
      setNotifications(notifs);
      setUserActivity(activity);
      setUserReports(reports);

      // Sum statistics
      const totalViews = publishedList.reduce((acc, b) => acc + (b.viewsCount || 0), 0);
      const totalLikes = publishedList.reduce((acc, b) => acc + (b.likesCount || 0), 0);
      const totalComments = publishedList.reduce((acc, b) => acc + (b.commentsCount || 0), 0);
      const writerStats = blogService.getWriterStats(user.uid);

      setStats({
        blogs: blogs.length,
        published: publishedList.length,
        drafts: draftsList.length,
        likes: totalLikes,
        views: totalViews,
        comments: totalComments,
        followers: writerStats.followersCount
      });
    } catch (err) {
      console.error("Dashboard data fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const handleDeleteBlog = async (blogId) => {
    if (window.confirm("Are you sure you want to delete this blog? This cannot be undone.")) {
      try {
        await blogService.handleReportAction(blogId, 'delete', 'user-system', 'Deleted by user request');
        loadData();
      } catch (err) {
        console.error("Delete blog failed:", err);
      }
    }
  };

  const handleRemoveBookmark = async (blogId) => {
    try {
      await blogService.bookmarkBlog(blogId, user.uid);
      setSavedBlogs(prev => prev.filter(b => b.blogId !== blogId));
    } catch (err) {
      console.error(err);
    }
  };

  // 24 Hour editing window checker
  const canEdit = (blog) => {
    if (blog.status === 'draft') return true;
    const createdTime = new Date(blog.createdAt).getTime();
    const now = Date.now();
    const diffHours = (now - createdTime) / 3600000;
    return diffHours < 24;
  };

  // Find best performing blog
  const bestBlog = [...myBlogs]
    .sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0))[0];

  if (!user) {
    return (
      <div className="container" style={{ padding: '6rem 1.5rem', textAlign: 'center' }}>
        <h2>Session Required</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Please log in to view your creator dashboard.</p>
        <button onClick={() => navigate('/')} className="btn btn-primary" style={{ marginTop: '1.5rem' }}>Back Home</button>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem 5rem' }}>
      
      {loading ? (
        <div style={{ textAlign: 'center', padding: '8rem 0' }}>
          <div style={{ display: 'inline-block', width: '40px', height: '40px', border: '3px solid var(--border-color)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
          <h3 style={{ marginTop: '1.5rem', color: 'var(--text-secondary)' }}>Configuring creator console...</h3>
        </div>
      ) : (
        <div>
          {/* Welcome Card & CTA */}
          <div className="glass" style={{
            padding: '2.5rem',
            borderRadius: '20px',
            border: '1px solid var(--border-color)',
            marginBottom: '2.5rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1.5rem',
            background: 'linear-gradient(135deg, var(--bg-secondary) 0%, rgba(36, 87, 230, 0.04) 100%)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
              <img 
                src={user.photoURL} 
                alt={user.name} 
                style={{ width: '72px', height: '72px', borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--primary)' }}
              />
              <div>
                <h1 style={{ fontSize: '1.8rem', fontWeight: 800, margin: 0, fontFamily: 'var(--font-heading)' }}>
                  Welcome back, {user.name}!
                </h1>
                <p style={{ color: 'var(--text-secondary)', margin: '0.25rem 0 0 0', fontSize: '0.92rem' }}>
                  Manage your writings, analyze readers stats, and view dashboard notifications.
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <Link to="/write" className="btn btn-primary" style={{ borderRadius: '50px', padding: '0.6rem 1.5rem', gap: '0.4rem' }}>
                <PlusCircle size={18} /> Write New Story
              </Link>
              <Link to={`/profile/${user.uid}`} className="btn btn-secondary" style={{ borderRadius: '50px', padding: '0.6rem 1.5rem' }}>
                Public Profile
              </Link>
            </div>
          </div>

          {/* Main Grid: Left Side Tabs + Right Side Info Panel */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '220px 1fr',
            gap: '2.5rem',
          }} className="dashboard-grid-layout">
            
            {/* Sidebar Navigation Tabs */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <button 
                onClick={() => navigate('/dashboard?tab=overview')}
                className={`dashboard-nav-tab ${activeTab === 'overview' ? 'active' : ''}`}
              >
                <BarChart2 size={16} /> Overview
              </button>
              <button 
                onClick={() => navigate('/dashboard?tab=articles')}
                className={`dashboard-nav-tab ${activeTab === 'articles' ? 'active' : ''}`}
              >
                <FileText size={16} /> My Articles ({stats.published})
              </button>
              <button 
                onClick={() => navigate('/dashboard?tab=drafts')}
                className={`dashboard-nav-tab ${activeTab === 'drafts' ? 'active' : ''}`}
              >
                <Edit3 size={16} /> Drafts ({stats.drafts})
              </button>
              <button 
                onClick={() => navigate('/dashboard?tab=bookmarks')}
                className={`dashboard-nav-tab ${activeTab === 'bookmarks' ? 'active' : ''}`}
              >
                <BookMarked size={16} /> Saved Blogs ({savedBlogs.length})
              </button>
              <button 
                onClick={() => navigate('/dashboard?tab=reports')}
                className={`dashboard-nav-tab ${activeTab === 'reports' ? 'active' : ''}`}
                style={{ color: userReports.length > 0 ? 'var(--danger)' : 'inherit' }}
              >
                <ShieldAlert size={16} /> Safety Reports {userReports.length > 0 && `(${userReports.length})`}
              </button>
              <button 
                onClick={() => navigate('/dashboard?tab=activity')}
                className={`dashboard-nav-tab ${activeTab === 'activity' ? 'active' : ''}`}
              >
                <Activity size={16} /> Activity timeline
              </button>
            </div>

            {/* Central Area Content Canvas */}
            <div style={{ minWidth: 0 }}>
              
              {/* Tab 1: Overview Section */}
              {activeTab === 'overview' && (
                <div>
                  <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '1.5rem', fontFamily: 'var(--font-heading)' }}>Performance Summary</h2>
                  
                  {/* KPI stats blocks */}
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                    gap: '1.25rem',
                    marginBottom: '2.5rem'
                  }}>
                    <div className="glass card-padding" style={{ borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                      <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Total Articles</p>
                      <h3 style={{ margin: '0.4rem 0 0 0', fontSize: '1.8rem', fontWeight: 900, color: 'var(--primary)' }}>{stats.published}</h3>
                    </div>
                    <div className="glass card-padding" style={{ borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                      <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Total Views</p>
                      <h3 style={{ margin: '0.4rem 0 0 0', fontSize: '1.8rem', fontWeight: 900, color: 'var(--primary)' }}>{stats.views}</h3>
                    </div>
                    <div className="glass card-padding" style={{ borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                      <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Likes Received</p>
                      <h3 style={{ margin: '0.4rem 0 0 0', fontSize: '1.8rem', fontWeight: 900, color: 'var(--primary)' }}>{stats.likes}</h3>
                    </div>
                    <div className="glass card-padding" style={{ borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                      <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Total Comments</p>
                      <h3 style={{ margin: '0.4rem 0 0 0', fontSize: '1.8rem', fontWeight: 900, color: 'var(--primary)' }}>{stats.comments}</h3>
                    </div>
                    <div className="glass card-padding" style={{ borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                      <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Followers</p>
                      <h3 style={{ margin: '0.4rem 0 0 0', fontSize: '1.8rem', fontWeight: 900, color: 'var(--primary)' }}>{stats.followers}</h3>
                    </div>
                  </div>

                  {/* Goal Progress Bars */}
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                    gap: '2rem',
                    marginBottom: '2.5rem'
                  }}>
                    <div className="glass" style={{ padding: '1.5rem', borderRadius: '14px', border: '1px solid var(--border-color)' }}>
                      <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', fontWeight: 700 }}>Monthly Likes Target</h4>
                      <p style={{ margin: '0 0 1rem 0', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Reach 500 likes on published blogs this month.</p>
                      <div style={{ height: '8px', backgroundColor: 'var(--border-color)', borderRadius: '4px', overflow: 'hidden' }}>
                        <div style={{ width: `${Math.min(100, (stats.likes / 500) * 100)}%`, height: '100%', backgroundColor: 'var(--primary)' }} />
                      </div>
                      <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.8rem', fontWeight: 600, display: 'flex', justifyContent: 'space-between' }}>
                        <span>Progress</span>
                        <span>{stats.likes} / 500 ({Math.min(100, Math.round((stats.likes / 500) * 100))}%)</span>
                      </p>
                    </div>

                    <div className="glass" style={{ padding: '1.5rem', borderRadius: '14px', border: '1px solid var(--border-color)' }}>
                      <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', fontWeight: 700 }}>Subscribers Benchmark</h4>
                      <p style={{ margin: '0 0 1rem 0', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Reach 100 followers to unlock community awards.</p>
                      <div style={{ height: '8px', backgroundColor: 'var(--border-color)', borderRadius: '4px', overflow: 'hidden' }}>
                        <div style={{ width: `${Math.min(100, (stats.followers / 100) * 100)}%`, height: '100%', backgroundColor: 'var(--accent-purple)' }} />
                      </div>
                      <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.8rem', fontWeight: 600, display: 'flex', justifyContent: 'space-between' }}>
                        <span>Progress</span>
                        <span>{stats.followers} / 100 ({Math.min(100, Math.round((stats.followers / 100) * 100))}%)</span>
                      </p>
                    </div>
                  </div>

                  {/* Best Performing Blog Spot */}
                  {bestBlog && (
                    <div className="glass" style={{ padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
                      <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: '0 0 1rem 0', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <TrendingUp size={16} /> Best Performing Article
                      </h3>
                      <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                        <img 
                          src={bestBlog.coverImageUrl} 
                          alt={bestBlog.title} 
                          style={{ width: '120px', height: '80px', objectFit: 'cover', borderRadius: '8px' }}
                        />
                        <div style={{ flexGrow: 1 }}>
                          <span className="badge badge-primary" style={{ fontSize: '0.65rem' }}>{bestBlog.category}</span>
                          <h4 style={{ fontSize: '1.15rem', fontWeight: 800, margin: '0.35rem 0' }}>
                            <Link to={`/blog/${bestBlog.slug}`} className="title-hover">{bestBlog.title}</Link>
                          </h4>
                          <div style={{ display: 'flex', gap: '1.25rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}><Eye size={12} /> {bestBlog.viewsCount} reads</span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}><Heart size={12} /> {bestBlog.likesCount} likes</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Tab 2: Articles List */}
              {activeTab === 'articles' && (
                <div>
                  <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '1.5rem', fontFamily: 'var(--font-heading)' }}>My Published Articles</h2>
                  
                  {myBlogs.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      {myBlogs.map(blog => {
                        const editable = canEdit(blog);
                        return (
                          <div 
                            key={blog.blogId} 
                            className="glass" 
                            style={{ 
                              padding: '1.25rem', 
                              borderRadius: '12px', 
                              border: '1px solid var(--border-color)',
                              display: 'flex', 
                              gap: '1.25rem', 
                              alignItems: 'center',
                              flexWrap: 'wrap',
                              opacity: blog.status === 'hidden' ? 0.7 : 1
                            }}
                          >
                            <img 
                              src={blog.coverImageUrl} 
                              alt={blog.title} 
                              style={{ width: '100px', height: '64px', objectFit: 'cover', borderRadius: '8px', flexShrink: 0 }}
                            />
                            
                            <div style={{ flexGrow: 1, minWidth: 0 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                                <span className="badge badge-primary" style={{ fontSize: '0.65rem' }}>{blog.category}</span>
                                {blog.status === 'reported' && <span className="badge" style={{ backgroundColor: 'var(--warning)', color: '#000', fontSize: '0.65rem' }}>Reported</span>}
                                {blog.status === 'hidden' && <span className="badge" style={{ backgroundColor: 'var(--danger)', color: '#fff', fontSize: '0.65rem' }}>Hidden by Admin</span>}
                              </div>
                              <h4 style={{ margin: '0.4rem 0', fontSize: '1.05rem', fontWeight: 700, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                                <Link to={`/blog/${blog.slug}`} className="title-hover">{blog.title}</Link>
                              </h4>
                              <p style={{ margin: 0, fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                                Published {new Date(blog.createdAt).toLocaleDateString()} · <Eye size={10} style={{ verticalAlign: 'middle', marginLeft: '0.3rem' }} /> {blog.viewsCount} reads · <Heart size={10} style={{ verticalAlign: 'middle', marginLeft: '0.3rem' }} /> {blog.likesCount} likes
                              </p>
                            </div>

                            {/* Actions block */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
                              <Link 
                                to={`/blog/${blog.slug}`} 
                                className="btn btn-secondary btn-sm"
                                style={{ borderRadius: '20px', padding: '0.4rem 0.88rem' }}
                              >
                                View
                              </Link>
                              
                              {editable ? (
                                <Link 
                                  to={`/edit/${blog.blogId}`} 
                                  className="btn btn-secondary btn-sm"
                                  style={{ borderRadius: '20px', padding: '0.4rem 0.88rem', gap: '0.2rem' }}
                                >
                                  <Edit3 size={12} /> Edit
                                </Link>
                              ) : (
                                <button 
                                  disabled
                                  className="btn btn-secondary btn-sm"
                                  style={{ borderRadius: '20px', padding: '0.4rem 0.88rem', gap: '0.2rem', opacity: 0.5, cursor: 'not-allowed', display: 'flex', alignItems: 'center' }}
                                  title="Edits are locked 24 hours after publishing."
                                >
                                  <Lock size={12} /> Locked
                                </button>
                              )}
                              
                              <button 
                                onClick={() => handleDeleteBlog(blog.blogId)}
                                className="btn btn-secondary btn-sm"
                                style={{ borderRadius: '20px', padding: '0.4rem 0.88rem', color: 'var(--danger)', gap: '0.2rem' }}
                              >
                                <Trash2 size={12} /> Delete
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div style={{ textAlign: 'center', padding: '4rem 1rem', background: 'var(--bg-secondary)', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
                      <FileText size={32} style={{ opacity: 0.5, marginBottom: '0.75rem' }} />
                      <h3 style={{ margin: 0, fontSize: '1.1rem' }}>No articles published yet</h3>
                      <p style={{ margin: '0.25rem 0 1rem 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Share your expertise and build your audience on BlogVerse.</p>
                      <Link to="/write" className="btn btn-primary btn-sm">Write first story</Link>
                    </div>
                  )}
                </div>
              )}

              {/* Tab 3: Drafts List */}
              {activeTab === 'drafts' && (
                <div>
                  <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '1.5rem', fontFamily: 'var(--font-heading)' }}>My Drafts</h2>
                  
                  {draftBlogs.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      {draftBlogs.map(blog => (
                        <div 
                          key={blog.blogId} 
                          className="glass" 
                          style={{ 
                            padding: '1.25rem', 
                            borderRadius: '12px', 
                            border: '1px solid var(--border-color)',
                            display: 'flex', 
                            gap: '1.25rem', 
                            alignItems: 'center',
                            flexWrap: 'wrap'
                          }}
                        >
                          <div style={{ flexGrow: 1, minWidth: 0 }}>
                            <span className="badge badge-primary" style={{ fontSize: '0.65rem' }}>{blog.category || 'Technology'}</span>
                            <h4 style={{ margin: '0.4rem 0', fontSize: '1.05rem', fontWeight: 700, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                              {blog.title || 'Untitled Draft'}
                            </h4>
                            <p style={{ margin: 0, fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                              Saved {new Date(blog.updatedAt || blog.createdAt).toLocaleDateString()}
                            </p>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
                            <Link 
                              to={`/write?draft=${blog.blogId}`} 
                              className="btn btn-primary btn-sm"
                              style={{ borderRadius: '20px', padding: '0.4rem 0.88rem' }}
                            >
                              Continue writing
                            </Link>
                            <button 
                              onClick={() => handleDeleteBlog(blog.blogId)}
                              className="btn btn-secondary btn-sm"
                              style={{ borderRadius: '20px', padding: '0.4rem 0.88rem', color: 'var(--danger)', gap: '0.2rem' }}
                            >
                              <Trash2 size={12} /> Delete
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ textAlign: 'center', padding: '4rem 1rem', background: 'var(--bg-secondary)', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
                      <Edit3 size={32} style={{ opacity: 0.5, marginBottom: '0.75rem' }} />
                      <h3 style={{ margin: 0, fontSize: '1.1rem' }}>No drafts saved</h3>
                      <p style={{ margin: '0.25rem 0 1rem 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Drafts are auto-saved as you write to prevent losing progress.</p>
                      <Link to="/write" className="btn btn-primary btn-sm">Start writing</Link>
                    </div>
                  )}
                </div>
              )}

              {/* Tab 4: Bookmarked Saved Blogs */}
              {activeTab === 'bookmarks' && (
                <div>
                  <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '1.5rem', fontFamily: 'var(--font-heading)' }}>Saved Articles</h2>
                  
                  {savedBlogs.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      {savedBlogs.map(blog => (
                        <div 
                          key={blog.blogId} 
                          className="glass" 
                          style={{ 
                            padding: '1.25rem', 
                            borderRadius: '12px', 
                            border: '1px solid var(--border-color)',
                            display: 'flex', 
                            gap: '1.25rem', 
                            alignItems: 'center',
                            flexWrap: 'wrap'
                          }}
                        >
                          <img 
                            src={blog.coverImageUrl} 
                            alt={blog.title} 
                            style={{ width: '100px', height: '64px', objectFit: 'cover', borderRadius: '8px', flexShrink: 0 }}
                          />
                          
                          <div style={{ flexGrow: 1, minWidth: 0 }}>
                            <span className="badge badge-primary" style={{ fontSize: '0.65rem' }}>{blog.category}</span>
                            <h4 style={{ margin: '0.4rem 0', fontSize: '1.05rem', fontWeight: 700, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                              <Link to={`/blog/${blog.slug}`} className="title-hover">{blog.title}</Link>
                            </h4>
                            <p style={{ margin: 0, fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                              By {blog.author?.name} · {blog.viewsCount} views
                            </p>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
                            <Link 
                              to={`/blog/${blog.slug}`} 
                              className="btn btn-secondary btn-sm"
                              style={{ borderRadius: '20px', padding: '0.4rem 0.88rem' }}
                            >
                              Read
                            </Link>
                            <button 
                              onClick={() => handleRemoveBookmark(blog.blogId)}
                              className="btn btn-secondary btn-sm"
                              style={{ borderRadius: '20px', padding: '0.4rem 0.88rem', color: 'var(--danger)' }}
                              title="Remove bookmark"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ textAlign: 'center', padding: '4rem 1rem', background: 'var(--bg-secondary)', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
                      <BookMarked size={32} style={{ opacity: 0.5, marginBottom: '0.75rem' }} />
                      <h3 style={{ margin: 0, fontSize: '1.1rem' }}>No bookmarked articles</h3>
                      <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Bookmark articles you like to read them later here.</p>
                    </div>
                  )}
                </div>
              )}

              {/* Tab 5: Content Safety Reports */}
              {activeTab === 'reports' && (
                <div>
                  <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '1.5rem', fontFamily: 'var(--font-heading)' }}>Safety & Reports</h2>
                  
                  {userReports.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      {userReports.map(rep => (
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
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                            <span style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--danger)', textTransform: 'uppercase' }}>
                              FLAGGED CONTENT: {rep.targetType.toUpperCase()}
                            </span>
                            <span className="badge" style={{ backgroundColor: rep.status === 'reviewed' ? 'var(--primary-light)' : 'rgba(239, 68, 68, 0.1)', color: rep.status === 'reviewed' ? 'var(--primary)' : 'var(--danger)', fontSize: '0.7rem' }}>
                              {rep.status}
                            </span>
                          </div>
                          
                          <p style={{ margin: '0.5rem 0', fontSize: '0.92rem', fontWeight: 700 }}>
                            Reason: <span style={{ textTransform: 'capitalize', color: 'var(--text-primary)' }}>{rep.reason}</span>
                          </p>
                          
                          <p style={{ margin: '0.5rem 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                            Reporter Note: "{rep.description || 'No comment left.'}"
                          </p>
                          
                          {rep.status === 'reviewed' && (
                            <div style={{ marginTop: '1rem', padding: '0.75rem 1rem', backgroundColor: 'var(--bg-tertiary)', borderRadius: '6px', fontSize: '0.8rem' }}>
                              <strong>Admin Review Decision:</strong> Resolved by system administration.
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ textAlign: 'center', padding: '4rem 1rem', background: 'var(--bg-secondary)', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
                      <CheckCheck size={32} style={{ color: 'var(--success)', marginBottom: '0.75rem' }} />
                      <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Community status clean</h3>
                      <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Your writings comply with BlogVerse content guidelines. No current report flags.</p>
                    </div>
                  )}
                </div>
              )}

              {/* Tab 6: Activity timeline */}
              {activeTab === 'activity' && (
                <div>
                  <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '1.5rem', fontFamily: 'var(--font-heading)' }}>Recent Activity</h2>
                  
                  {userActivity.length > 0 ? (
                    <div style={{ 
                      display: 'flex', 
                      flexDirection: 'column', 
                      gap: '1.5rem', 
                      paddingLeft: '1.5rem', 
                      borderLeft: '2px solid var(--border-color)',
                      position: 'relative',
                      marginTop: '1rem'
                    }}>
                      {userActivity.map((act, idx) => (
                        <div key={idx} style={{ position: 'relative' }}>
                          <span style={{ 
                            position: 'absolute', 
                            left: '-29px', 
                            top: '4px', 
                            width: '10px', 
                            height: '10px', 
                            borderRadius: '50%', 
                            backgroundColor: act.type === 'publish' ? 'var(--success)' : (act.type === 'like' ? 'var(--danger)' : 'var(--primary)'), 
                            border: '2px solid var(--bg-primary)' 
                          }}></span>
                          <p style={{ fontSize: '0.88rem', color: 'var(--text-primary)', margin: 0, fontWeight: 500 }}>{act.message}</p>
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{new Date(act.timestamp).toLocaleDateString()} at {new Date(act.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ textAlign: 'center', padding: '4rem 1rem', background: 'var(--bg-secondary)', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
                      <Activity size={32} style={{ opacity: 0.5, marginBottom: '0.75rem' }} />
                      <h3 style={{ margin: 0, fontSize: '1.1rem' }}>No activity logs</h3>
                      <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Publish blogs, like posts, or comment to see your logs timeline.</p>
                    </div>
                  )}
                </div>
              )}

            </div>

          </div>
        </div>
      )}

      <style>{`
        .dashboard-nav-tab {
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
        .dashboard-nav-tab:hover {
          background-color: var(--bg-tertiary);
          color: var(--text-primary);
        }
        .dashboard-nav-tab.active {
          background-color: var(--primary-light);
          color: var(--primary);
        }
        .card-padding {
          padding: 1.25rem;
        }
        @media (max-width: 768px) {
          .dashboard-grid-layout {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
