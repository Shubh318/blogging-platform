import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { blogService } from '../firebase/blogService';
import { useAuth } from '../hooks/useAuth';
import BlogCard from '../components/BlogCard';
import { 
  Globe, Calendar, FileText, Heart, Users, Eye, 
  MessageSquare, Pin, CheckCircle2, Share2, Mail, Settings, Edit3, ShieldAlert 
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

export default function Profile() {
  const { username: profileUserId } = useParams();
  const { user } = useAuth();
  
  const isOwner = user && user.uid === profileUserId;

  const [profileUser, setProfileUser] = useState(null);
  const [userBlogs, setUserBlogs] = useState([]);
  const [pinnedBlog, setPinnedBlog] = useState(null);
  const [userComments, setUserComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Active Tab: 'published', 'popular', 'about', 'comments'
  const [activeTab, setActiveTab] = useState('published');
  
  // Interaction States
  const [isFollowing, setIsFollowing] = useState(false);
  const [stats, setStats] = useState({ blogs: 0, likes: 0, views: 0, followers: 0, following: 0 });

  useEffect(() => {
    async function loadProfileData() {
      setLoading(true);
      setError('');
      try {
        const usersList = await blogService.getUsers();
        const foundUser = usersList.find(u => u.uid === profileUserId);
        
        if (!foundUser) {
          throw new Error('User profile not found.');
        }
        setProfileUser(foundUser);

        // Fetch user blogs, pinned blog
        const [blogs, pinned] = await Promise.all([
          blogService.getBlogs({ authorId: profileUserId }),
          blogService.getPinnedBlog(profileUserId)
        ]);

        setUserBlogs(blogs);
        setPinnedBlog(pinned);

        // Fetch stats
        const writerStats = blogService.getWriterStats(profileUserId);
        const totalViews = blogs.reduce((acc, b) => acc + (b.viewsCount || 0), 0);

        setStats({
          blogs: blogs.length,
          likes: writerStats.totalLikes,
          views: totalViews,
          followers: writerStats.followersCount,
          following: profileUserId === 'user-sophia' ? 42 : (profileUserId === 'user-alex' ? 31 : 12)
        });

        // Load comments written by this user
        const allComments = JSON.parse(localStorage.getItem('bv_comments') || '[]');
        const filteredComments = allComments.filter(c => c.userId === profileUserId && c.status === 'active');
        const allBlogs = JSON.parse(localStorage.getItem('bv_blogs') || '[]');
        
        const mappedComments = filteredComments.map(c => {
          const blog = allBlogs.find(b => b.blogId === c.blogId);
          return {
            ...c,
            blogTitle: blog ? blog.title : 'Deleted Blog',
            blogSlug: blog ? blog.slug : ''
          };
        });
        setUserComments(mappedComments);

        if (user) {
          setIsFollowing(blogService.isFollowingWriter(profileUserId, user.uid));
        }
      } catch (err) {
        setError(err.message || 'Error loading profile.');
      } finally {
        setLoading(false);
      }
    }
    loadProfileData();
  }, [profileUserId, user]);

  const handleFollowToggle = async () => {
    if (!user) {
      alert("Sign in to follow writers.");
      return;
    }
    try {
      const following = await blogService.toggleFollowWriter(profileUserId, user.uid);
      setIsFollowing(following);
      
      const writerStats = blogService.getWriterStats(profileUserId);
      setStats(prev => ({
        ...prev,
        followers: writerStats.followersCount
      }));
    } catch (err) {
      console.error(err);
    }
  };

  const handlePinToggle = async (blogId) => {
    try {
      const pinnedId = await blogService.pinBlog(blogId, user.uid);
      if (pinnedId === blogId) {
        const pinned = await blogService.getPinnedBlog(user.uid);
        setPinnedBlog(pinned);
      } else {
        setPinnedBlog(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: '10rem 0', color: 'var(--text-muted)' }}>
        <div style={{ display: 'inline-block', width: '40px', height: '40px', border: '3px solid var(--border-color)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        <h3 style={{ marginTop: '1.5rem' }}>Loading creator profile...</h3>
      </div>
    );
  }

  if (error || !profileUser) {
    return (
      <div className="container" style={{ padding: '6rem 1.5rem', textAlign: 'center' }}>
        <h2 className="text-danger">Profile Not Available</h2>
        <p style={{ color: 'var(--text-secondary)' }}>{error || 'This user does not exist or has been disabled.'}</p>
        <Link to="/" className="btn btn-primary" style={{ marginTop: '1.5rem' }}>Back to Homepage</Link>
      </div>
    );
  }

  const popularBlogs = [...userBlogs]
    .sort((a, b) => b.viewsCount - a.viewsCount);

  const getGradientForExpertise = (expertise) => {
    switch (expertise) {
      case 'Coding': return 'linear-gradient(135deg, #1E3A8A 0%, #3B82F6 100%)';
      case 'AI': return 'linear-gradient(135deg, #4C1D95 0%, #8B5CF6 100%)';
      case 'Business': return 'linear-gradient(135deg, #064E3B 0%, #10B981 100%)';
      case 'Travel': return 'linear-gradient(135deg, #78350F 0%, #F59E0B 100%)';
      case 'Health': return 'linear-gradient(135deg, #831843 0%, #EC4899 100%)';
      case 'Lifestyle': return 'linear-gradient(135deg, #0F172A 0%, #64748B 100%)';
      default: return 'linear-gradient(135deg, var(--primary), var(--accent))';
    }
  };

  return (
    <div className="container" style={{ padding: '0 1.5rem 5rem', maxWidth: '1000px' }}>
      
      {/* 1. COVER BANNER BACKGROUND */}
      <div style={{
        height: '240px',
        width: '100%',
        borderRadius: '0 0 20px 20px',
        background: getGradientForExpertise(profileUser.expertise),
        position: 'relative',
        marginBottom: '64px',
        boxShadow: 'var(--shadow-md)'
      }}>
        {/* Profile Avatar sitting in middle border */}
        <img 
          src={profileUser.photoURL} 
          alt={profileUser.name} 
          style={{
            width: '120px',
            height: '120px',
            borderRadius: '50%',
            border: '4px solid var(--bg-primary)',
            position: 'absolute',
            bottom: '-60px',
            left: '30px',
            objectFit: 'cover',
            boxShadow: 'var(--shadow-lg)',
            backgroundColor: 'var(--bg-secondary)'
          }}
        />
      </div>

      {/* 2. PROFILE HEADER DETAILS */}
      <div style={{ padding: '0 15px', marginBottom: '2.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem' }}>
          <div>
            <h1 style={{ fontSize: '2.4rem', fontWeight: 900, display: 'flex', alignItems: 'center', gap: '0.5rem', fontFamily: 'var(--font-heading)' }}>
              {profileUser.name}
              <CheckCircle2 size={22} style={{ color: 'var(--primary)' }} fill="var(--primary-light)" title="Verified Creator" />
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 500 }}>@{profileUser.email.split('@')[0]}</p>
            
            {profileUser.expertise && (
              <span style={{ 
                display: 'inline-block', 
                fontSize: '0.72rem', 
                fontWeight: 800, 
                color: 'var(--primary)', 
                backgroundColor: 'var(--primary-light)', 
                padding: '0.2rem 0.6rem', 
                borderRadius: '12px',
                marginTop: '0.5rem',
                textTransform: 'uppercase'
              }}>
                {profileUser.expertise} Expert
              </span>
            )}
            
            <p style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginTop: '1rem', maxWidth: '700px', lineHeight: 1.6 }}>
              {profileUser.bio || "No biography provided yet."}
            </p>
          </div>

          {/* Action buttons (Owner vs Visitor) */}
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
            {isOwner ? (
              <>
                <Link to="/settings" className="btn btn-secondary btn-sm" style={{ gap: '0.25rem', borderRadius: '20px', padding: '0.5rem 1rem' }}><Settings size={14} /> Settings</Link>
                <Link to="/write" className="btn btn-primary btn-sm" style={{ gap: '0.25rem', borderRadius: '20px', padding: '0.5rem 1rem' }}><Edit3 size={14} /> Write Story</Link>
              </>
            ) : (
              <>
                <button 
                  onClick={handleFollowToggle}
                  className={isFollowing ? 'btn btn-secondary btn-sm' : 'btn btn-primary btn-sm'}
                  style={{ borderRadius: '20px', padding: '0.5rem 1.25rem' }}
                >
                  {isFollowing ? 'Following' : 'Follow'}
                </button>
                <a href={`mailto:${profileUser.email}`} className="btn btn-secondary btn-sm" style={{ gap: '0.25rem', borderRadius: '20px', padding: '0.5rem 1.25rem' }}><Mail size={14} /> Message</a>
              </>
            )}
          </div>
        </div>

        {/* Social Links */}
        <div style={{ display: 'flex', gap: '1.25rem', marginTop: '1.5rem', flexWrap: 'wrap', fontSize: '0.88rem' }}>
          {profileUser.socialLinks?.github && (
            <a href={profileUser.socialLinks.github} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--text-secondary)', fontWeight: 600 }} className="title-hover">
              <Github size={16} /> GitHub
            </a>
          )}
          {profileUser.socialLinks?.linkedin && (
            <a href={profileUser.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--text-secondary)', fontWeight: 600 }} className="title-hover">
              <Linkedin size={16} /> LinkedIn
            </a>
          )}
          {profileUser.socialLinks?.website && (
            <a href={profileUser.socialLinks.website} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--text-secondary)', fontWeight: 600 }} className="title-hover">
              <Globe size={16} /> Website
            </a>
          )}
        </div>

        {/* 3. STATISTICS ROW */}
        <div style={{
          display: 'flex',
          gap: '2.5rem',
          flexWrap: 'wrap',
          backgroundColor: 'var(--bg-secondary)',
          border: '1px solid var(--border-color)',
          borderRadius: '16px',
          padding: '1.25rem 2rem',
          marginTop: '2rem',
          fontSize: '0.88rem',
          color: 'var(--text-secondary)',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <div>
            <p style={{ margin: 0, fontWeight: 800, color: 'var(--text-primary)', fontSize: '1.1rem' }}>{stats.blogs}</p>
            <p style={{ margin: 0, fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Blogs</p>
          </div>
          <div>
            <p style={{ margin: 0, fontWeight: 800, color: 'var(--text-primary)', fontSize: '1.1rem' }}>{stats.followers}</p>
            <p style={{ margin: 0, fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Followers</p>
          </div>
          <div>
            <p style={{ margin: 0, fontWeight: 800, color: 'var(--text-primary)', fontSize: '1.1rem' }}>{stats.following}</p>
            <p style={{ margin: 0, fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Following</p>
          </div>
          <div>
            <p style={{ margin: 0, fontWeight: 800, color: 'var(--text-primary)', fontSize: '1.1rem' }}>{stats.likes}</p>
            <p style={{ margin: 0, fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Likes</p>
          </div>
          <div>
            <p style={{ margin: 0, fontWeight: 800, color: 'var(--text-primary)', fontSize: '1.1rem' }}>{stats.views}</p>
            <p style={{ margin: 0, fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Views</p>
          </div>
          
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.8rem' }} className="text-muted">
            <Calendar size={15} /> 
            <span>Joined {new Date(profileUser.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
          </div>
        </div>
      </div>

      {/* 4. PINNED BLOG CONTAINER */}
      {pinnedBlog && activeTab === 'published' && (
        <div className="glass" style={{ padding: '1.75rem', borderRadius: '18px', marginBottom: '2.5rem', borderLeft: '4px solid var(--primary)', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.3rem', letterSpacing: '0.5px' }}>
              <Pin size={13} fill="currentColor" /> PINNED ARTICLE
            </span>
            {isOwner && (
              <button 
                onClick={() => handlePinToggle(pinnedBlog.blogId)} 
                style={{ color: 'var(--text-muted)', fontSize: '0.75rem', cursor: 'pointer', background: 'none', border: 'none' }}
                className="title-hover"
              >
                Unpin Post
              </button>
            )}
          </div>
          <Link to={`/blog/${pinnedBlog.slug}`}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }} className="title-hover">
              {pinnedBlog.title}
            </h2>
          </Link>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: '0.6rem 0 1.25rem', lineHeight: 1.5 }}>
            {pinnedBlog.shortDescription}
          </p>
          <div style={{ display: 'flex', gap: '1.25rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}><Eye size={12} /> {pinnedBlog.viewsCount} views</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}><Heart size={12} /> {pinnedBlog.likesCount} likes</span>
          </div>
        </div>
      )}

      {/* 5. PROFILE SUB-TABS */}
      <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', marginBottom: '2.5rem', gap: '2rem', overflowX: 'auto' }} className="scrollbar-hidden">
        <button 
          onClick={() => setActiveTab('published')} 
          style={{ 
            paddingBottom: '0.75rem', 
            fontWeight: 700, 
            fontSize: '0.95rem', 
            cursor: 'pointer', 
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'published' ? '3px solid var(--primary)' : '3px solid transparent', 
            color: activeTab === 'published' ? 'var(--primary)' : 'var(--text-secondary)',
            transition: 'color 0.2s, border-color 0.2s'
          }}
        >
          Published
        </button>
        <button 
          onClick={() => setActiveTab('popular')} 
          style={{ 
            paddingBottom: '0.75rem', 
            fontWeight: 700, 
            fontSize: '0.95rem', 
            cursor: 'pointer', 
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'popular' ? '3px solid var(--primary)' : '3px solid transparent', 
            color: activeTab === 'popular' ? 'var(--primary)' : 'var(--text-secondary)',
            transition: 'color 0.2s, border-color 0.2s'
          }}
        >
          Popular
        </button>
        <button 
          onClick={() => setActiveTab('about')} 
          style={{ 
            paddingBottom: '0.75rem', 
            fontWeight: 700, 
            fontSize: '0.95rem', 
            cursor: 'pointer', 
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'about' ? '3px solid var(--primary)' : '3px solid transparent', 
            color: activeTab === 'about' ? 'var(--primary)' : 'var(--text-secondary)',
            transition: 'color 0.2s, border-color 0.2s'
          }}
        >
          About
        </button>
        <button 
          onClick={() => setActiveTab('comments')} 
          style={{ 
            paddingBottom: '0.75rem', 
            fontWeight: 700, 
            fontSize: '0.95rem', 
            cursor: 'pointer', 
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'comments' ? '3px solid var(--primary)' : '3px solid transparent', 
            color: activeTab === 'comments' ? 'var(--primary)' : 'var(--text-secondary)',
            transition: 'color 0.2s, border-color 0.2s'
          }}
        >
          Comments
        </button>
      </div>

      {/* Tab content wrappers */}
      <div>
        {/* Tab content: Published Blogs */}
        {activeTab === 'published' && (
          <>
            {userBlogs.length > 0 ? (
              <div className="grid grid-3" style={{ gap: '2rem' }}>
                {userBlogs.map(blog => (
                  <div key={blog.blogId} style={{ height: '395px', position: 'relative' }}>
                    <BlogCard blog={blog} />
                    {isOwner && (
                      <button 
                        onClick={() => handlePinToggle(blog.blogId)}
                        style={{
                          position: 'absolute',
                          top: '12px',
                          right: '50px',
                          backgroundColor: 'rgba(15, 23, 42, 0.75)',
                          color: pinnedBlog?.blogId === blog.blogId ? 'var(--primary)' : '#fff',
                          border: 'none',
                          borderRadius: '6px',
                          padding: '0.35rem 0.6rem',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.25rem',
                          fontSize: '0.7rem',
                          zIndex: 10,
                          fontWeight: 700,
                          backdropFilter: 'blur(4px)'
                        }}
                      >
                        <Pin size={11} fill={pinnedBlog?.blogId === blog.blogId ? 'currentColor' : 'none'} /> Pin
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="glass" style={{ textAlign: 'center', padding: '5rem 2rem', borderRadius: '16px' }}>
                <FileText size={40} className="text-muted" style={{ marginBottom: '1rem' }} />
                <h3>No articles published</h3>
                {isOwner ? (
                  <>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Start writing your first BlogVerse story today.</p>
                    <Link to="/write" className="btn btn-primary btn-sm">Write first article</Link>
                  </>
                ) : (
                  <p style={{ color: 'var(--text-secondary)' }}>This writer hasn't published any articles yet.</p>
                )}
              </div>
            )}
          </>
        )}

        {/* Tab content: Popular Blogs */}
        {activeTab === 'popular' && (
          <>
            {popularBlogs.length > 0 ? (
              <div className="grid grid-3" style={{ gap: '2rem' }}>
                {popularBlogs.map(blog => (
                  <div key={blog.blogId} style={{ height: '395px' }}>
                    <BlogCard blog={blog} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="glass" style={{ textAlign: 'center', padding: '5rem 2rem', borderRadius: '16px' }}>
                <FileText size={40} className="text-muted" style={{ marginBottom: '1rem' }} />
                <h3>No articles published</h3>
                <p style={{ color: 'var(--text-secondary)' }}>This writer hasn't published any articles yet.</p>
              </div>
            )}
          </>
        )}

        {/* Tab content: About */}
        {activeTab === 'about' && (
          <div className="glass" style={{ padding: '2.5rem', borderRadius: '18px', display: 'flex', flexDirection: 'column', gap: '2rem', border: '1px solid var(--border-color)' }}>
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 1rem 0', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                Biography
              </h3>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, fontSize: '0.95rem', margin: 0 }}>
                {profileUser.bio || "This writer has not shared a biography yet."}
              </p>
            </div>

            {profileUser.expertise && (
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 1rem 0' }}>
                  Areas of Expertise
                </h3>
                <span className="badge badge-primary" style={{ fontSize: '0.85rem', padding: '0.4rem 0.8rem' }}>
                  {profileUser.expertise}
                </span>
              </div>
            )}

            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 1rem 0' }}>
                Creator Statistics
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
                <div style={{ padding: '1rem', backgroundColor: 'var(--bg-tertiary)', borderRadius: '10px', textAlign: 'center' }}>
                  <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: 900, color: 'var(--primary)' }}>{stats.blogs}</p>
                  <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Articles Written</p>
                </div>
                <div style={{ padding: '1rem', backgroundColor: 'var(--bg-tertiary)', borderRadius: '10px', textAlign: 'center' }}>
                  <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: 900, color: 'var(--primary)' }}>{stats.followers}</p>
                  <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Subscribers</p>
                </div>
                <div style={{ padding: '1rem', backgroundColor: 'var(--bg-tertiary)', borderRadius: '10px', textAlign: 'center' }}>
                  <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: 900, color: 'var(--primary)' }}>{stats.likes}</p>
                  <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Likes Received</p>
                </div>
                <div style={{ padding: '1rem', backgroundColor: 'var(--bg-tertiary)', borderRadius: '10px', textAlign: 'center' }}>
                  <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: 900, color: 'var(--primary)' }}>{stats.views}</p>
                  <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Total Reads</p>
                </div>
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              <span>Account Type: <strong style={{ color: 'var(--text-secondary)', textTransform: 'capitalize' }}>{profileUser.role}</strong></span>
              <span>Joined: {new Date(profileUser.createdAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</span>
            </div>
          </div>
        )}

        {/* Tab content: Comments */}
        {activeTab === 'comments' && (
          <div className="glass" style={{ padding: '2rem', borderRadius: '18px', border: '1px solid var(--border-color)' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1.5rem' }}>Recent Comments</h3>
            
            {userComments.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {userComments.map(c => (
                  <div 
                    key={c.commentId} 
                    style={{ 
                      padding: '1.25rem', 
                      backgroundColor: 'var(--bg-tertiary)', 
                      borderRadius: '12px',
                      border: '1px solid var(--border-color)'
                    }}
                  >
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '0 0 0.5rem 0' }}>
                      On article: <Link to={`/blog/${c.blogSlug}`} style={{ color: 'var(--primary)', fontWeight: 700 }} className="title-hover">{c.blogTitle}</Link>
                    </p>
                    <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-primary)', fontStyle: 'italic' }}>
                      "{c.text}"
                    </p>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', marginTop: '0.5rem' }}>
                      Published {new Date(c.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
                <MessageSquare size={32} style={{ opacity: 0.5, marginBottom: '0.75rem', color: 'var(--text-muted)' }} />
                <p style={{ color: 'var(--text-muted)', margin: 0 }}>No recent comments written by this user.</p>
              </div>
            )}
          </div>
        )}
      </div>

    </div>
  );
}
