import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { blogService } from '../firebase/blogService';
import { useAuth } from '../hooks/useAuth';
import { hasBadWords } from '../utils/badWordsFilter';
import BlogCard from '../components/BlogCard';
import { 
  Heart, MessageSquare, Eye, Clock, Share2, AlertTriangle, 
  Send, Check, Link2, Flag, ArrowLeft, BookMarked, Share 
} from 'lucide-react';

export default function BlogDetail({ onOpenLogin }) {
  const { slug } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [blog, setBlog] = useState(null);
  const [comments, setComments] = useState([]);
  const [relatedBlogs, setRelatedBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Scroll Progress Bar
  const [scrollProgress, setScrollProgress] = useState(0);

  // Interaction States
  const [isLiked, setIsLiked] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [commentError, setCommentError] = useState('');
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [showShareTooltip, setShowShareTooltip] = useState(false);
  const [toc, setToc] = useState([]);

  // Report Modal States
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportType, setReportType] = useState('blog'); // 'blog' or 'comment'
  const [reportTargetId, setReportTargetId] = useState('');
  const [reportReason, setReportReason] = useState('spam');
  const [reportDesc, setReportDesc] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportSuccess, setReportSuccess] = useState(false);

  // Scroll tracking
  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const progress = (window.scrollY / totalHeight) * 100;
        setScrollProgress(progress);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fetch blog details
  useEffect(() => {
    async function loadBlogDetails() {
      setLoading(true);
      setError('');
      try {
        const fetchedBlog = await blogService.getBlogBySlug(slug);
        setBlog(fetchedBlog);
        
        // Parse Table of Contents headers
        parseHeaders(fetchedBlog.content, fetchedBlog.contentBlocks);

        // Fetch Comments & Related blogs
        const [blogComments, allCategoryBlogs] = await Promise.all([
          blogService.getComments(fetchedBlog.blogId),
          blogService.getBlogs({ category: fetchedBlog.category })
        ]);
        
        setComments(blogComments);
        
        // Exclude current blog
        const related = allCategoryBlogs
          .filter(b => b.blogId !== fetchedBlog.blogId)
          .slice(0, 3);
        setRelatedBlogs(related);
        
        // Check if current user liked/bookmarked this blog
        if (user) {
          setIsLiked(blogService.hasUserLikedBlog(fetchedBlog.blogId, user.uid));
          setIsBookmarked(blogService.hasBookmarked(fetchedBlog.blogId, user.uid));
          
          // Log to reading history
          blogService.addToReadingHistory(fetchedBlog.blogId, user.uid);
        }
      } catch (err) {
        setError(err.message || 'Error loading blog entry.');
      } finally {
        setLoading(false);
      }
    }
    loadBlogDetails();
  }, [slug, user]);

  // Parse markdown headers to construct a dynamic Table of Contents
  const parseHeaders = (contentStr, contentBlocks = []) => {
    const parsedHeaders = [];
    
    if (contentBlocks && contentBlocks.length > 0) {
      contentBlocks.forEach(block => {
        if (block.type === 'heading') {
          const title = (block.value || '').trim();
          if (title) {
            const id = title.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-');
            parsedHeaders.push({ title, level: 2, id });
          }
        }
      });
    } else if (contentStr) {
      const lines = contentStr.split('\n');
      lines.forEach(line => {
        if (line.startsWith('### ')) {
          const title = line.substring(4).trim();
          const id = title.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-');
          parsedHeaders.push({ title, level: 3, id });
        } else if (line.startsWith('## ')) {
          const title = line.substring(3).trim();
          const id = title.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-');
          parsedHeaders.push({ title, level: 2, id });
        }
      });
    }
    
    setToc(parsedHeaders);
  };

  const handleLike = async () => {
    if (!user) {
      onOpenLogin();
      return;
    }
    try {
      const { likesCount, isLiked: liked } = await blogService.likeBlog(blog.blogId, user.uid);
      setBlog(prev => ({ ...prev, likesCount }));
      setIsLiked(liked);
    } catch (err) {
      console.error("Like error:", err);
    }
  };

  const handleBookmark = async () => {
    if (!user) {
      onOpenLogin();
      return;
    }
    try {
      const bookmarked = await blogService.bookmarkBlog(blog.blogId, user.uid);
      setIsBookmarked(bookmarked);
    } catch (err) {
      console.error("Bookmark error:", err);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    setCommentError('');
    if (!user) {
      onOpenLogin();
      return;
    }
    if (!commentText.trim()) return;

    if (hasBadWords(commentText)) {
      setCommentError('Your content contains words that are not allowed on BlogVerse. Please edit the highlighted text and try again.');
      return;
    }

    setCommentSubmitting(true);
    try {
      const addedComment = await blogService.addComment(blog.blogId, user.uid, commentText.trim());
      setComments(prev => [...prev, addedComment]);
      setBlog(prev => ({ ...prev, commentsCount: prev.commentsCount + 1 }));
      setCommentText('');
    } catch (err) {
      console.error("Comment submission failed:", err);
      setCommentError(err.message || 'Failed to submit comment.');
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setShowShareTooltip(true);
    setTimeout(() => setShowShareTooltip(false), 2000);
  };

  const handleShareSocial = (platform) => {
    const url = encodeURIComponent(window.location.href);
    const title = encodeURIComponent(blog ? blog.title : 'Check this out!');
    
    let shareUrl = '';
    if (platform === 'whatsapp') {
      shareUrl = `https://api.whatsapp.com/send?text=${title}%20${url}`;
    } else if (platform === 'linkedin') {
      shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
    }
    
    window.open(shareUrl, '_blank', 'noopener,noreferrer');
  };

  const handleOpenReport = (type, targetId) => {
    if (!user) {
      onOpenLogin();
      return;
    }
    setReportType(type);
    setReportTargetId(targetId);
    setReportReason('spam');
    setReportDesc('');
    setReportSuccess(false);
    setReportModalOpen(true);
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    setReportSubmitting(true);
    try {
      await blogService.reportContent(
        reportType,
        reportTargetId,
        user.uid,
        reportReason,
        reportDesc.trim()
      );
      setReportSuccess(true);
      setTimeout(() => {
        setReportModalOpen(false);
        if (reportType === 'blog') {
          navigate('/');
        }
      }, 1500);
    } catch (err) {
      console.error("Report filing failed:", err);
    } finally {
      setReportSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '10rem 0', color: 'var(--text-muted)' }}>
        <h2>Fetching article content...</h2>
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="container" style={{ padding: '6rem 1.5rem', textAlign: 'center' }}>
        <h2 className="text-danger" style={{ marginBottom: '1rem' }}>Article Unavailable</h2>
        <p style={{ color: 'var(--text-secondary)' }}>{error || 'The blog post you requested does not exist or has been moderated.'}</p>
        <Link to="/" className="btn btn-primary" style={{ marginTop: '1.5rem' }}>
          Back to Homepage
        </Link>
      </div>
    );
  }

  return (
    <div style={{ position: 'relative' }}>
      
      {/* Scroll Progress Bar indicator */}
      <div style={{
        position: 'fixed',
        top: '70px',
        left: 0,
        width: `${scrollProgress}%`,
        height: '4px',
        backgroundColor: 'var(--primary)',
        transition: 'width 0.1s ease',
        zIndex: 101
      }}></div>

      {/* Main Structural Container */}
      <div className="container" style={{ padding: '3rem 1.5rem 5rem', maxWidth: '1000px' }}>
        
        <div className="sticky-sidebar-container">
          
          {/* DESKTOP STICKY SIDEBAR (LEFT SIDE) */}
          <div className="sticky-sidebar-left">
            <button onClick={handleLike} className={`sticky-action-btn ${isLiked ? 'active' : ''}`} title="Like article">
              <Heart size={22} fill={isLiked ? 'currentColor' : 'none'} />
              <span>{blog.likesCount}</span>
            </button>

            <button onClick={handleBookmark} className={`sticky-action-btn`} style={{ color: isBookmarked ? 'var(--primary)' : 'var(--text-secondary)' }} title="Bookmark article">
              <BookMarked size={22} fill={isBookmarked ? 'currentColor' : 'none'} />
              <span>Save</span>
            </button>

            <button onClick={handleCopyLink} className="sticky-action-btn" title="Copy article link">
              <Link2 size={22} />
              <span>Link</span>
            </button>

            <button onClick={() => handleOpenReport('blog', blog.blogId)} className="sticky-action-btn" style={{ color: 'var(--danger)' }} title="Report article">
              <Flag size={18} />
              <span>Report</span>
            </button>
          </div>

          {/* MAIN ARTICLE READING CANVAS */}
          <div className="sticky-article-main" style={{ maxWidth: '720px' }}>
            
            {/* Breadcrumbs & Category */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
              <Link to="/blogs" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.88rem', color: 'var(--text-muted)' }} className="nav-link-hover">
                <ArrowLeft size={14} /> Explore
              </Link>
              <span style={{ color: 'var(--text-muted)' }}>/</span>
              <span className="badge badge-primary">{blog.category}</span>
            </div>

            {/* Title */}
            <h1 style={{
              fontSize: '2.6rem',
              fontWeight: 900,
              lineHeight: 1.15,
              color: 'var(--text-primary)',
              marginBottom: '1rem',
              letterSpacing: '-0.5px'
            }}>
              {blog.title}
            </h1>

            {/* Description */}
            <p style={{
              fontSize: '1.2rem',
              color: 'var(--text-secondary)',
              lineHeight: 1.4,
              marginBottom: '2rem'
            }}>
              {blog.shortDescription}
            </p>

            {/* Author Profile card */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '1rem 0',
              borderTop: '1px solid var(--border-color)',
              borderBottom: '1px solid var(--border-color)',
              marginBottom: '2.5rem',
              flexWrap: 'wrap',
              gap: '1rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Link to={`/profile/${blog.authorId}`}>
                  <img 
                    src={blog.author.photoURL} 
                    alt={blog.author.name} 
                    style={{ width: '48px', height: '48px', borderRadius: '50%', border: '2px solid var(--primary)', objectFit: 'cover' }}
                  />
                </Link>
                <div>
                  <p style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                    <Link to={`/profile/${blog.authorId}`} className="title-hover">{blog.author.name}</Link>
                  </p>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    Published on {new Date(blog.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Clock size={16} /> {blog.readTime} min read</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Eye size={16} /> {blog.viewsCount} views</span>
              </div>
            </div>

            {/* Cover Image */}
            <div style={{
              width: '100%',
              maxHeight: '400px',
              borderRadius: '12px',
              overflow: 'hidden',
              marginBottom: '2.5rem'
            }}>
              <img 
                src={blog.coverImageUrl} 
                alt={blog.title} 
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>

            {/* DYNAMIC TABLE OF CONTENTS (for articles with headers) */}
            {toc.length > 0 && (
              <div className="toc-container">
                <p className="toc-title">Table of Contents</p>
                <ul className="toc-list">
                  {toc.map((header, idx) => (
                    <li key={idx} style={{ paddingLeft: header.level === 3 ? '1rem' : '0' }}>
                      <a href={`#${header.id}`} className="toc-link" onClick={(e) => {
                        e.preventDefault();
                        const el = document.getElementById(header.id);
                        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      }}>
                        {header.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Reading Content Body */}
            <div className="article-content" style={{ whiteSpace: 'pre-wrap', fontFamily: 'var(--font-sans)', fontSize: '1.05rem', lineHeight: '1.8' }}>
              {blog.contentBlocks && blog.contentBlocks.length > 0 ? (
                blog.contentBlocks.map((block, idx) => {
                  switch (block.type) {
                    case 'heading': {
                      const val = (block.value || '').trim();
                      const id = val.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-');
                      return <h2 key={block.id || idx} id={id} style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, marginTop: '2.5rem', marginBottom: '1rem', color: 'var(--text-primary)' }}>{val}</h2>;
                    }
                    case 'paragraph':
                      return <p key={block.id || idx} style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '1.1rem', lineHeight: '1.8' }}>{block.value}</p>;
                    case 'quote':
                      return (
                        <blockquote key={block.id || idx} style={{
                          borderLeft: '4px solid var(--primary)',
                          paddingLeft: '1.5rem',
                          margin: '2.5rem 0',
                          fontStyle: 'italic',
                          fontSize: '1.25rem',
                          color: 'var(--text-primary)',
                          fontFamily: 'var(--font-serif)'
                        }}>
                          {block.value}
                        </blockquote>
                      );
                    case 'code':
                      return (
                        <pre key={block.id || idx} style={{
                          backgroundColor: 'var(--bg-tertiary)',
                          padding: '1.25rem',
                          borderRadius: '8px',
                          overflowX: 'auto',
                          fontFamily: 'monospace',
                          fontSize: '0.9rem',
                          margin: '1.5rem 0',
                          border: '1px solid var(--border-color)'
                        }}>
                          <code>{block.value}</code>
                        </pre>
                      );
                    case 'divider':
                      return <hr key={block.id || idx} style={{ border: 0, borderTop: '1px solid var(--border-color)', margin: '3rem 0' }} />;
                    case 'image':
                      return (
                        <figure key={block.id || idx} style={{ margin: '3rem 0', textAlign: 'center' }}>
                          <img
                            src={block.url}
                            alt={block.caption || 'Article block image'}
                            style={{ maxWidth: '100%', borderRadius: '12px', height: 'auto', display: 'block', margin: '0 auto', boxShadow: 'var(--shadow-md)' }}
                          />
                          {block.caption && (
                            <figcaption style={{
                              marginTop: '0.75rem',
                              fontSize: '0.88rem',
                              color: 'var(--text-muted)',
                              fontStyle: 'italic'
                            }}>
                              {block.caption}
                            </figcaption>
                          )}
                        </figure>
                      );
                    default:
                      return null;
                  }
                })
              ) : (
                /* Fallback raw content parser */
                blog.content.split('\n').map((line, idx) => {
                  if (line.startsWith('### ')) {
                    const val = line.substring(4).trim();
                    const id = val.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-');
                    return <h3 key={idx} id={id} style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, marginTop: '2rem' }}>{val}</h3>;
                  } else if (line.startsWith('## ')) {
                    const val = line.substring(3).trim();
                    const id = val.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-');
                    return <h2 key={idx} id={id} style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, marginTop: '2rem' }}>{val}</h2>;
                  }
                  return <React.Fragment key={idx}>{line}{'\n'}</React.Fragment>;
                })
              )}
            </div>

            {/* Tags badges */}
            {blog.tags && blog.tags.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', margin: '3rem 0 2rem' }}>
                {blog.tags.map(tag => (
                  <Link 
                    key={tag} 
                    to={`/blogs?tag=${tag}`} 
                    style={{
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      backgroundColor: 'var(--bg-tertiary)',
                      color: 'var(--text-secondary)',
                      padding: '0.3rem 0.75rem',
                      borderRadius: '15px',
                      transition: 'background 0.2s'
                    }}
                    className="tag-badge"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}

            {/* Horizontal share bar (also fallback if desktop sticky hides) */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '1.25rem 0',
              borderTop: '1px solid var(--border-color)',
              borderBottom: '1px solid var(--border-color)',
              margin: '2rem 0 3rem'
            }}>
              <div style={{ display: 'flex', gap: '1rem', fontSize: '0.85rem' }}>
                <button onClick={handleLike} className="btn btn-secondary btn-sm" style={{ gap: '0.3rem', color: isLiked ? 'var(--danger)' : 'inherit' }}>
                  <Heart size={14} fill={isLiked ? 'currentColor' : 'none'} /> Like ({blog.likesCount})
                </button>
                <button onClick={handleBookmark} className="btn btn-secondary btn-sm" style={{ gap: '0.3rem', color: isBookmarked ? 'var(--primary)' : 'inherit' }}>
                  <BookMarked size={14} fill={isBookmarked ? 'currentColor' : 'none'} /> Bookmark
                </button>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', position: 'relative' }}>
                <button onClick={handleCopyLink} className="btn btn-secondary btn-sm" style={{ gap: '0.2rem', borderRadius: '20px' }} title="Copy Link"><Link2 size={12} /> Copy Link</button>
                <button onClick={() => handleShareSocial('whatsapp')} className="btn btn-secondary btn-sm" style={{ gap: '0.2rem', borderRadius: '20px' }}>WhatsApp</button>
                <button onClick={() => handleShareSocial('linkedin')} className="btn btn-secondary btn-sm" style={{ gap: '0.2rem', borderRadius: '20px' }}>LinkedIn</button>
                
                {showShareTooltip && (
                  <span className="glass" style={{ position: 'absolute', top: '-40px', right: '50%', transform: 'translateX(50%)', padding: '0.25rem 0.5rem', fontSize: '0.72rem', backgroundColor: 'var(--primary)', color: '#fff', borderRadius: '4px' }}>Copied!</span>
                )}
              </div>
            </div>

            {/* DISCUSSION FEED */}
            <section style={{ marginBottom: '4rem' }}>
              <h3 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '1.5rem' }}>
                Discussion ({comments.length})
              </h3>

              {user ? (
                <form onSubmit={handleCommentSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2.5rem' }}>
                  {commentError && (
                    <div className="glass" style={{
                      padding: '0.75rem 1rem',
                      borderRadius: '8px',
                      color: 'var(--danger)',
                      backgroundColor: 'rgba(220, 38, 38, 0.05)',
                      borderColor: 'var(--danger)',
                      fontSize: '0.85rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      borderLeft: '4px solid var(--danger)'
                    }}>
                      <AlertTriangle size={16} />
                      <span>{commentError}</span>
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <img src={user.photoURL} alt={user.name} style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} />
                    <div style={{ flexGrow: 1 }}>
                      <textarea
                        className="form-control"
                        placeholder="Comment on this article (bad words blocked)..."
                        rows={3}
                        value={commentText}
                        onChange={(e) => {
                          setCommentText(e.target.value);
                          if (commentError) setCommentError('');
                        }}
                        disabled={commentSubmitting}
                        required
                      />
                      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                        <button type="submit" className="btn btn-primary btn-sm" disabled={commentSubmitting || !commentText.trim()} style={{ gap: '0.3rem' }}>
                          <Send size={12} /> {commentSubmitting ? 'Posting...' : 'Comment'}
                        </button>
                      </div>
                    </div>
                  </div>
                </form>
              ) : (
                <div className="glass" style={{ padding: '1.5rem', textAlign: 'center', marginBottom: '2.5rem' }}>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem', fontSize: '0.9rem' }}>Sign in to write comments.</p>
                  <button onClick={onOpenLogin} className="btn btn-primary btn-sm">Sign In</button>
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {comments.map(c => (
                  <div key={c.commentId} style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1.25rem' }}>
                    <img src={c.user.photoURL} alt={c.user.name} style={{ width: '36px', height: '36px', borderRadius: '50%' }} />
                    <div style={{ flexGrow: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                        <h4 style={{ fontSize: '0.88rem', fontWeight: 700 }}>{c.user.name}</h4>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{new Date(c.createdAt).toLocaleDateString()}</span>
                          <button onClick={() => handleOpenReport('comment', c.commentId)} style={{ color: 'var(--text-muted)', cursor: 'pointer' }} title="Report"><Flag size={12} /></button>
                        </div>
                      </div>
                      <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>{c.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* RELATED POSTS */}
            {relatedBlogs.length > 0 && (
              <section style={{ borderTop: '1px solid var(--border-color)', paddingTop: '3rem' }}>
                <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '1.5rem' }}>More related articles</h3>
                <div className="grid grid-3">
                  {relatedBlogs.map(rel => (
                    <div key={rel.blogId} style={{ height: '380px' }}>
                      <BlogCard blog={rel} />
                    </div>
                  ))}
                </div>
              </section>
            )}

          </div>

        </div>

      </div>

      {/* MOBILE BOTTOM FLOATING ACTION BAR OVERLAY */}
      <div className="mobile-bottom-actions glass" style={{
        position: 'fixed',
        bottom: '60px', /* rests above MobileBottomNav */
        left: 0,
        right: 0,
        height: '45px',
        backgroundColor: 'var(--glass-bg)',
        backdropFilter: 'blur(10px)',
        borderTop: '1px solid var(--border-color)',
        display: 'none',
        alignItems: 'center',
        justifyContent: 'space-around',
        zIndex: 998,
        padding: '0 1rem'
      }}>
        <button onClick={handleLike} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: isLiked ? 'var(--danger)' : 'var(--text-secondary)' }}>
          <Heart size={16} fill={isLiked ? 'currentColor' : 'none'} />
          <span style={{ fontSize: '0.75rem' }}>{blog.likesCount}</span>
        </button>
        
        <button onClick={handleBookmark} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: isBookmarked ? 'var(--primary)' : 'var(--text-secondary)' }}>
          <BookMarked size={16} fill={isBookmarked ? 'currentColor' : 'none'} />
          <span style={{ fontSize: '0.75rem' }}>Save</span>
        </button>

        <button onClick={handleCopyLink} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--text-secondary)' }}>
          <Share2 size={16} />
          <span style={{ fontSize: '0.75rem' }}>Share</span>
        </button>

        <button onClick={() => handleOpenReport('blog', blog.blogId)} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--danger)' }}>
          <Flag size={14} />
          <span style={{ fontSize: '0.75rem' }}>Flag</span>
        </button>
      </div>

      {/* REPORT CONTENT DIALOG MODAL */}
      {reportModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          backdropFilter: 'blur(5px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1100,
          padding: '1rem'
        }} onClick={() => setReportModalOpen(false)}>
          
          <div className="glass" style={{
            width: '100%',
            maxWidth: '440px',
            padding: '2.5rem',
            backgroundColor: 'var(--bg-secondary)',
            borderRadius: '16px'
          }} onClick={(e) => e.stopPropagation()}>
            {reportSuccess ? (
              <div style={{ textAlign: 'center', padding: '1rem 0' }}>
                <Check size={48} className="text-success" style={{ marginBottom: '1rem' }} />
                <h3>Report Submitted</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Thank you. Moderation team will review this shortly.</p>
              </div>
            ) : (
              <form onSubmit={handleReportSubmit}>
                <div style={{ display: 'flex', gap: '0.5rem', color: 'var(--danger)', marginBottom: '1rem' }}>
                  <AlertTriangle size={24} />
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Report Abuse</h3>
                </div>
                
                <div className="form-group">
                  <label className="form-label">Reason</label>
                  <select className="form-control" value={reportReason} onChange={(e) => setReportReason(e.target.value)}>
                    <option value="spam">Spam / Advertisements</option>
                    <option value="hate_speech">Hate Speech</option>
                    <option value="copyright">Plagiarism / Copyright</option>
                    <option value="abusive">Abusive Language</option>
                    <option value="inappropriate">Adult Content</option>
                    <option value="other">Other reason</option>
                  </select>
                </div>

                <div className="form-group" style={{ marginBottom: '1.75rem' }}>
                  <label className="form-label">Explanation</label>
                  <textarea className="form-control" rows={4} placeholder="Details..." value={reportDesc} onChange={(e) => setReportDesc(e.target.value)} required />
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setReportModalOpen(false)}>Cancel</button>
                  <button type="submit" className="btn btn-danger btn-sm" disabled={reportSubmitting}>Submit Report</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .mobile-bottom-actions {
            display: flex !important;
          }
        }
      `}</style>
    </div>
  );
}
