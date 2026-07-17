import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { blogService } from '../firebase/blogService';
import { useVisitorLimit } from '../hooks/useVisitorLimit';
import { useAuth } from '../hooks/useAuth';
import BlogCard from '../components/BlogCard';
import LoginModal from '../components/LoginModal';
import heroBgImage from '../assets/hero_bg.png';
import { 
  Search, Sparkles, Heart, 
  MessageSquare, Users, BookOpen, ArrowRight, Check, Plus, 
  Mail, CheckCircle2, ChevronDown, Compass, PenTool, Eye,
  Zap, Globe, TrendingUp, UserPlus, MessageCircle, BarChart2
} from 'lucide-react';

export default function Home({ onOpenLogin }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { limitReached, timeLeftSeconds } = useVisitorLimit();
  
  const [blogs, setBlogs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [writers, setWriters] = useState([]);
  const [loading, setLoading] = useState(true);

  const [feedCategory, setFeedCategory] = useState('');
  const [feedSort, setFeedSort] = useState('latest');
  const [searchVal, setSearchVal] = useState('');
  const [followedWriters, setFollowedWriters] = useState({});
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSuccess, setNewsletterSuccess] = useState(false);
  const [showForcedLogin, setShowForcedLogin] = useState(false);

  useEffect(() => {
    async function loadHomeData() {
      try {
        const [allBlogs, allCats, allUsers] = await Promise.all([
          blogService.getBlogs(),
          blogService.getCategories(),
          blogService.getUsers()
        ]);
        setBlogs(allBlogs);
        setCategories(allCats);
        const creators = allUsers.filter(u => u.role !== 'admin').slice(0, 6);
        setWriters(creators);
        if (user) {
          const followMap = {};
          for (const w of creators) {
            followMap[w.uid] = blogService.isFollowingWriter(w.uid, user.uid);
          }
          setFollowedWriters(followMap);
        }
      } catch (err) {
        console.error("Home load error:", err);
      } finally {
        setLoading(false);
      }
    }
    loadHomeData();
  }, [user]);

  useEffect(() => {
    if (limitReached && !user) {
      setShowForcedLogin(true);
    } else {
      setShowForcedLogin(false);
    }
  }, [limitReached, user]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchVal.trim()) {
      navigate(`/blogs?search=${encodeURIComponent(searchVal.trim())}`);
    }
  };

  const handleFollowToggle = async (writerId) => {
    if (!user) { onOpenLogin(); return; }
    try {
      const isFollowing = await blogService.toggleFollowWriter(writerId, user.uid);
      setFollowedWriters(prev => ({ ...prev, [writerId]: isFollowing }));
      setWriters(prev => prev.map(w => {
        if (w.uid === writerId) {
          const stats = blogService.getWriterStats(writerId);
          return { ...w, followersCount: stats.followersCount };
        }
        return w;
      }));
    } catch (err) { console.error(err); }
  };

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      // Store in localStorage for mock backend
      const subs = JSON.parse(localStorage.getItem('bv_newsletter_subscribers') || '[]');
      subs.push({ email: newsletterEmail.trim(), subscribedAt: new Date().toISOString() });
      localStorage.setItem('bv_newsletter_subscribers', JSON.stringify(subs));
      setNewsletterSuccess(true);
      setNewsletterEmail('');
      setTimeout(() => setNewsletterSuccess(false), 4000);
    }
  };

  // Feed filtering & sorting
  const getFilteredFeed = () => {
    let result = [...blogs];
    if (feedCategory) {
      result = result.filter(b => b.category.toLowerCase() === feedCategory.toLowerCase());
    }
    if (feedSort === 'trending') {
      result.sort((a, b) => {
        const scoreA = (a.viewsCount || 0) + (a.likesCount || 0) * 4 + (a.commentsCount || 0) * 2;
        const scoreB = (b.viewsCount || 0) + (b.likesCount || 0) * 4 + (b.commentsCount || 0) * 2;
        return scoreB - scoreA;
      });
    } else if (feedSort === 'views') {
      result.sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0));
    } else if (feedSort === 'likes') {
      result.sort((a, b) => (b.likesCount || 0) - (a.likesCount || 0));
    } else if (feedSort === 'featured') {
      result = result.filter(b => (b.viewsCount || 0) > 400);
      result.sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0));
    } else {
      result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    return result;
  };

  const feedBlogs = getFilteredFeed();

  // Group blogs into magazine pattern: [large, small1, small2, horizontal]
  const buildFeedGroups = () => {
    const groups = [];
    for (let i = 0; i < feedBlogs.length; i += 4) {
      groups.push(feedBlogs.slice(i, i + 4));
    }
    return groups.slice(0, 4); // Show max 4 groups (16 blogs) on homepage
  };

  const feedGroups = buildFeedGroups();

  // Why BlogVerse benefits
  const benefits = [
    { icon: <PenTool size={24} />, title: 'Build Your Writing Identity', desc: 'Establish your personal brand with a professional public profile showcasing your articles and engagement.' },
    { icon: <Globe size={24} />, title: 'Reach Readers Who Care', desc: 'Your stories reach a community of students, developers, creators, and lifelong learners globally.' },
    { icon: <UserPlus size={24} />, title: 'Follow Writers and Creators', desc: 'Build connections by following writers whose work inspires you. Get updates on their latest posts.' },
    { icon: <MessageCircle size={24} />, title: 'Join Discussions', desc: 'Engage in meaningful conversations through comments. Share feedback and learn from peers.' },
    { icon: <Zap size={24} />, title: 'Share Ideas Freely', desc: 'Publish without barriers. No paywalls, no approval queues. Your voice, your platform, your audience.' },
    { icon: <BarChart2 size={24} />, title: 'Track Your Growth', desc: 'Monitor views, likes, followers, and engagement trends from your creator dashboard analytics.' }
  ];

  return (
    <div style={{ position: 'relative', minHeight: '80vh' }}>
      
      <div className={showForcedLogin ? 'limit-blurred' : ''} style={{ paddingBottom: '3rem' }}>
        
        {/* ═══════════════════════════════════════════════════════ */}
        {/* 1. HERO SECTION                                        */}
        {/* ═══════════════════════════════════════════════════════ */}
        <section style={{
          padding: '5rem 0 4rem',
          backgroundImage: `var(--hero-overlay), url(${heroBgImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Floating gradient blobs */}
          <div style={{
            position: 'absolute', top: '-60px', left: '-40px',
            width: '320px', height: '320px', borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(36,87,230,0.12), transparent 70%)',
            animation: 'blobPulse 6s ease-in-out infinite', pointerEvents: 'none'
          }} />
          <div style={{
            position: 'absolute', bottom: '-80px', right: '-60px',
            width: '400px', height: '400px', borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(124,58,237,0.1), transparent 70%)',
            animation: 'blobPulse 8s ease-in-out infinite 2s', pointerEvents: 'none'
          }} />

          <div className="container" style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '3rem',
            alignItems: 'center',
            position: 'relative',
            zIndex: 2
          }}>
            {/* Left: Text Content */}
            <div className="animate-fade-up">
              <span className="badge badge-primary" style={{ marginBottom: '1.25rem', letterSpacing: '1.5px', fontSize: '0.72rem' }}>WELCOME TO BLOGVERSE</span>
              
              <h1 style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(2.8rem, 5vw, 4.2rem)',
                fontWeight: 900,
                lineHeight: 1.05,
                letterSpacing: '-2px',
                marginBottom: '1.25rem',
                color: 'var(--ink-black, var(--text-primary))'
              }}>
                Share Your{' '}
                <span style={{
                  background: 'linear-gradient(135deg, var(--primary), var(--accent-purple))',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent'
                }}>Thoughts</span>
                <br />With The World.
              </h1>
              
              <p style={{
                color: 'var(--text-secondary)',
                fontSize: '1.15rem',
                lineHeight: 1.6,
                maxWidth: '520px',
                marginBottom: '2rem'
              }}>
                A creative writing community for students, developers, creators, and everyday readers. Publish stories, join discussions, and grow your audience.
              </p>

              <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
                <Link to="/blogs" className="btn btn-primary" style={{ gap: '0.4rem', borderRadius: '25px', padding: '0.7rem 1.5rem' }}>
                  Start Reading <ArrowRight size={16} />
                </Link>
                {user ? (
                  <Link to="/write" className="btn btn-secondary" style={{ borderRadius: '25px', padding: '0.7rem 1.5rem' }}>
                    Write a Blog
                  </Link>
                ) : (
                  <button onClick={onOpenLogin} className="btn btn-secondary" style={{ borderRadius: '25px', padding: '0.7rem 1.5rem' }}>
                    Write a Blog
                  </button>
                )}
              </div>

              {/* Writer avatar stack */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ display: 'flex' }}>
                  {writers.slice(0, 4).map((w, i) => (
                    <img key={w.uid} src={w.photoURL} alt={w.name}
                      style={{
                        width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover',
                        border: '2px solid var(--bg-primary)',
                        marginLeft: i > 0 ? '-10px' : '0',
                        position: 'relative', zIndex: 4 - i
                      }}
                    />
                  ))}
                </div>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                  Join <span style={{ color: 'var(--primary)' }}>240+</span> writers already publishing
                </span>
              </div>
            </div>

            {/* Right: Visual Composition */}
            <div className="hero-visual-desktop" style={{ position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '380px' }}>
              {/* Floating mini blog card */}
              <div className="animate-float" style={{
                background: 'var(--bg-secondary)', borderRadius: '14px',
                padding: '1.25rem', width: '280px',
                boxShadow: 'var(--shadow-lg)', border: '1px solid var(--border-color)',
                position: 'relative', zIndex: 3
              }}>
                <span className="badge badge-primary" style={{ marginBottom: '0.6rem' }}>Technology</span>
                <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem', fontWeight: 700, lineHeight: 1.3, marginBottom: '0.5rem' }}>
                  The Future of Personal Tech in Everyday Life
                </h4>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <PenTool size={10} style={{ color: 'var(--primary)' }} />
                  </div>
                  <span>Alex Devlin</span>
                  <span>·</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.15rem' }}><Eye size={10} /> 1.2K</span>
                </div>
              </div>

              {/* Floating category pill 1 */}
              <div className="animate-float" style={{
                position: 'absolute', top: '15px', right: '10px',
                background: 'var(--bg-secondary)', borderRadius: '20px',
                padding: '0.4rem 0.8rem', fontSize: '0.75rem', fontWeight: 600,
                color: 'var(--primary)', boxShadow: 'var(--shadow-md)',
                border: '1px solid var(--border-color)',
                animationDelay: '0.5s', zIndex: 2
              }}>
                <Sparkles size={12} style={{ marginRight: '0.3rem', verticalAlign: 'middle' }} /> AI & Tech
              </div>

              {/* Floating category pill 2 */}
              <div className="animate-float" style={{
                position: 'absolute', bottom: '30px', left: '0px',
                background: 'var(--bg-secondary)', borderRadius: '20px',
                padding: '0.4rem 0.8rem', fontSize: '0.75rem', fontWeight: 600,
                color: 'var(--accent-purple)', boxShadow: 'var(--shadow-md)',
                border: '1px solid var(--border-color)',
                animationDelay: '1s', zIndex: 2
              }}>
                <Heart size={12} style={{ marginRight: '0.3rem', verticalAlign: 'middle' }} /> Health & Wellness
              </div>

              {/* Stats floating pill */}
              <div className="animate-float" style={{
                position: 'absolute', bottom: '70px', right: '-10px',
                background: 'var(--bg-secondary)', borderRadius: '12px',
                padding: '0.6rem 1rem', boxShadow: 'var(--shadow-md)',
                border: '1px solid var(--border-color)',
                animationDelay: '1.5s', zIndex: 2
              }}>
                <p style={{ fontSize: '1.1rem', fontWeight: 900, color: 'var(--primary)', fontFamily: 'var(--font-heading)' }}>1,840+</p>
                <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600 }}>Articles Published</p>
              </div>
            </div>
          </div>

          {/* Hero Search Bar */}
          <div className="container" style={{ marginTop: '2.5rem', position: 'relative', zIndex: 2 }}>
            <form onSubmit={handleSearchSubmit} style={{
              display: 'flex', alignItems: 'center',
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border-color)',
              boxShadow: 'var(--shadow-lg)',
              borderRadius: '30px',
              padding: '0.7rem 1.25rem',
              width: '100%', maxWidth: '600px',
              margin: '0 auto'
            }}>
              <Search size={20} className="text-muted" style={{ marginRight: '0.75rem' }} />
              <input
                type="text"
                placeholder="Search articles, authors, categories..."
                style={{ width: '100%', fontSize: '0.95rem', color: 'var(--text-primary)', border: 'none', outline: 'none', background: 'none' }}
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
              />
              <button type="submit" className="btn btn-primary btn-sm" style={{ borderRadius: '20px', whiteSpace: 'nowrap' }}>
                Search
              </button>
            </form>

            {/* Category pills */}
            <div style={{
              display: 'flex', flexWrap: 'wrap', justifyContent: 'center',
              gap: '0.5rem', maxWidth: '740px', margin: '1.5rem auto 0'
            }}>
              {categories.slice(0, 8).map(cat => (
                <button
                  key={cat.categoryId}
                  onClick={() => navigate(`/blogs?category=${cat.slug}`)}
                  className="cat-chip"
                  style={{
                    backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)',
                    borderRadius: '20px', padding: '0.35rem 0.9rem',
                    fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', cursor: 'pointer'
                  }}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════ */}
        {/* 2. COMMUNITY STATS STRIP                               */}
        {/* ═══════════════════════════════════════════════════════ */}
        <section className="stats-strip">
          <div className="container" style={{ display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: '2rem', textAlign: 'center' }}>
            {[
              { val: '4.8K+', label: 'Active Readers' },
              { val: '240+', label: 'Writers' },
              { val: '1,840+', label: 'Published Articles' },
              { val: '12', label: 'Topic Categories' },
              { val: '5.2K+', label: 'Discussion Comments' }
            ].map(s => (
              <div className="stat-item" key={s.label}>
                <h3>{s.val}</h3>
                <p>{s.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════ */}
        {/* 3. FEED SHOWCASE (Magazine Pattern)                    */}
        {/* ═══════════════════════════════════════════════════════ */}
        <section className="container" style={{ marginTop: '4rem' }}>
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end',
            marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1rem'
          }}>
            <div>
              <h2 className="section-heading" style={{ fontSize: '1.8rem', marginBottom: '0.3rem' }}>
                <BookOpen size={22} className="text-primary" style={{ verticalAlign: 'middle', marginRight: '0.4rem' }} />
                Feed Showcase
              </h2>
              <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>Discover stories from every corner of BlogVerse.</p>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '20px', padding: '0.35rem 0.9rem' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>Hub:</span>
                <select value={feedCategory} onChange={(e) => setFeedCategory(e.target.value)}
                  style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', border: 'none', background: 'none', outline: 'none', cursor: 'pointer' }}>
                  <option value="">All Topics</option>
                  {categories.map(c => <option key={c.categoryId} value={c.slug}>{c.name}</option>)}
                </select>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '20px', padding: '0.35rem 0.9rem' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>Sort:</span>
                <select value={feedSort} onChange={(e) => setFeedSort(e.target.value)}
                  style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', border: 'none', background: 'none', outline: 'none', cursor: 'pointer' }}>
                  <option value="latest">Newest First</option>
                  <option value="trending">Trending</option>
                  <option value="views">Most Viewed</option>
                  <option value="likes">Most Liked</option>
                  <option value="featured">Featured</option>
                </select>
              </div>
            </div>
          </div>

          {/* Magazine Feed Groups */}
          {loading ? (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '3rem' }}>Loading feed...</p>
          ) : feedBlogs.length > 0 ? (
            <>
              {feedGroups.map((group, gIdx) => (
                <div key={gIdx} className="feed-pattern-group">
                  {group[0] && (
                    <div className="feed-large-card">
                      <BlogCard blog={group[0]} variant="large" />
                    </div>
                  )}
                  {group[1] && (
                    <div className="feed-small-card-top">
                      <BlogCard blog={group[1]} variant="small" />
                    </div>
                  )}
                  {group[2] && (
                    <div className="feed-small-card-bottom">
                      <BlogCard blog={group[2]} variant="small" />
                    </div>
                  )}
                  {group[3] && (
                    <div className="feed-horizontal-card">
                      <BlogCard blog={group[3]} variant="horizontal" />
                    </div>
                  )}
                </div>
              ))}
              
              <div style={{ textAlign: 'center', marginTop: '1rem' }}>
                <Link to="/blogs" className="btn btn-secondary" style={{ borderRadius: '25px', gap: '0.3rem' }}>
                  View All Articles <ArrowRight size={14} />
                </Link>
              </div>
            </>
          ) : (
            <div className="glass" style={{ textAlign: 'center', padding: '4rem', borderRadius: '16px' }}>
              <p style={{ color: 'var(--text-secondary)' }}>No articles found for this filter combination.</p>
            </div>
          )}
        </section>

        {/* ═══════════════════════════════════════════════════════ */}
        {/* 4. TOP WRITERS STRIP                                   */}
        {/* ═══════════════════════════════════════════════════════ */}
        <section style={{ backgroundColor: 'var(--bg-secondary)', padding: '4rem 0', marginTop: '4rem', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)' }}>
          <div className="container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
              <h2 className="section-heading" style={{ fontSize: '1.5rem' }}>
                <Users className="text-primary" size={20} style={{ verticalAlign: 'middle', marginRight: '0.4rem' }} />
                Writers to Follow
              </h2>
              <Link to="/writers" className="btn btn-secondary btn-sm" style={{ gap: '0.25rem', borderRadius: '20px' }}>
                View All <ArrowRight size={14} />
              </Link>
            </div>

            <div className="grid grid-3">
              {writers.slice(0, 6).map(writer => {
                const following = followedWriters[writer.uid];
                const stats = blogService.getWriterStats(writer.uid);
                return (
                  <div key={writer.uid} className="glass" style={{
                    padding: '1.75rem', textAlign: 'center', borderRadius: '16px',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem'
                  }}>
                    <Link to={`/profile/${writer.uid}`}>
                      <img src={writer.photoURL} alt={writer.name}
                        style={{ width: '72px', height: '72px', borderRadius: '50%', border: '3px solid var(--primary-light)', objectFit: 'cover' }}
                      />
                    </Link>
                    <div>
                      <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>
                        <Link to={`/profile/${writer.uid}`} className="title-hover">{writer.name}</Link>
                      </h3>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.15rem', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {writer.bio || 'Technical Content Writer'}
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem', fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                      <span><strong>{stats.totalBlogs}</strong> Blogs</span>
                      <span>•</span>
                      <span><strong>{stats.followersCount}</strong> Followers</span>
                    </div>
                    <button
                      onClick={() => handleFollowToggle(writer.uid)}
                      className={following ? 'btn btn-secondary btn-sm' : 'btn btn-primary btn-sm'}
                      style={{ gap: '0.25rem', padding: '0.3rem 0.9rem', borderRadius: '15px', fontSize: '0.8rem' }}
                    >
                      {following ? <Check size={12} /> : <Plus size={12} />}
                      {following ? 'Following' : 'Follow'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════ */}
        {/* 5. WHY WRITE ON BLOGVERSE                              */}
        {/* ═══════════════════════════════════════════════════════ */}
        <section className="container" style={{ marginTop: '4.5rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <h2 className="section-heading" style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>Why Publish on BlogVerse?</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', maxWidth: '540px', margin: '0 auto' }}>
              Everything you need to build your writing identity and connect with an engaged community.
            </p>
          </div>
          
          <div className="grid grid-3">
            {benefits.map((b, i) => (
              <div key={i} className="glass" style={{
                padding: '2rem', borderRadius: '16px',
                transition: 'transform 280ms ease, box-shadow 280ms ease'
              }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = 'var(--shadow-lg)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
              >
                <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
                  {b.icon}
                </div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>{b.title}</h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{b.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════ */}
        {/* 6. CATEGORY PREVIEW                                    */}
        {/* ═══════════════════════════════════════════════════════ */}
        <section className="container" style={{ marginTop: '4.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
            <div>
              <h2 className="section-heading" style={{ fontSize: '1.5rem', marginBottom: '0.3rem' }}>
                <Compass size={20} className="text-primary" style={{ verticalAlign: 'middle', marginRight: '0.4rem' }} />
                Browse by Category
              </h2>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>Explore topics that match your curiosity.</p>
            </div>
            <Link to="/categories" className="btn btn-secondary btn-sm" style={{ gap: '0.25rem', borderRadius: '20px' }}>
              All Categories <ArrowRight size={14} />
            </Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
            {categories.slice(0, 4).map(cat => {
              const catBlogs = blogs.filter(b => b.category.toLowerCase() === cat.name.toLowerCase()).slice(0, 3);
              if (catBlogs.length === 0) return null;
              return (
                <div key={cat.categoryId} style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '2.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ color: 'var(--primary)' }}>{cat.name}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                        {blogs.filter(b => b.category.toLowerCase() === cat.name.toLowerCase()).length} articles
                      </span>
                    </h3>
                    <Link to={`/blogs?category=${cat.slug}`} style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                      More <ArrowRight size={14} />
                    </Link>
                  </div>
                  <div className="grid grid-3">
                    {catBlogs.map(blog => (
                      <div key={blog.blogId} style={{ height: '380px' }}>
                        <BlogCard blog={blog} />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════ */}
        {/* 7. NEWSLETTER                                          */}
        {/* ═══════════════════════════════════════════════════════ */}
        <section className="container" style={{ marginTop: '4.5rem' }}>
          <div style={{
            padding: '3.5rem',
            borderRadius: '20px',
            textAlign: 'center',
            background: 'linear-gradient(135deg, rgba(36,87,230,0.06), rgba(124,58,237,0.08))',
            border: '1px solid var(--border-color)',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <div style={{
              position: 'absolute', top: '-50px', right: '-50px', width: '200px', height: '200px',
              borderRadius: '50%', background: 'radial-gradient(circle, rgba(34,211,238,0.08), transparent 70%)',
              pointerEvents: 'none'
            }} />
            
            <Mail size={40} className="text-primary" style={{ marginBottom: '1rem', display: 'inline-block' }} />
            <h2 className="section-heading" style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>Join the BlogVerse Newsletter</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', maxWidth: '480px', margin: '0 auto 2rem', lineHeight: 1.6 }}>
              Receive weekly popular developer digests, AI highlights, and creator guidelines right inside your inbox.
            </p>

            {newsletterSuccess ? (
              <div style={{ color: 'var(--success)', fontWeight: 700, fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
                <CheckCircle2 size={20} /> You will receive weekly best reads from BlogVerse!
              </div>
            ) : (
              <form onSubmit={handleNewsletterSubmit} style={{
                display: 'flex', gap: '0.5rem', maxWidth: '440px', margin: '0 auto', flexWrap: 'wrap'
              }}>
                <input
                  type="email"
                  className="form-control"
                  placeholder="Enter your email address..."
                  style={{ flexGrow: 1, borderRadius: '25px', padding: '0.7rem 1.25rem' }}
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  required
                />
                <button type="submit" className="btn btn-primary" style={{ borderRadius: '25px' }}>
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </section>

      </div>

      {/* Forced Sign-In Popup */}
      {showForcedLogin && (
        <LoginModal isOpen={true} onClose={() => {}} forcedMode={true} />
      )}

      {/* Floating Visitor Timer */}
      {!user && !limitReached && (
        <div className="glass" style={{
          position: 'fixed', bottom: '20px', right: '20px',
          padding: '0.75rem 1rem', borderRadius: '10px', boxShadow: 'var(--shadow-md)',
          zIndex: 90, display: 'flex', alignItems: 'center', gap: '0.5rem',
          fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)'
        }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--success)', display: 'inline-block' }} />
          Visitor Preview: {Math.floor(timeLeftSeconds / 60)}:{(timeLeftSeconds % 60).toString().padStart(2, '0')} remaining
        </div>
      )}

      <style>{`
        .limit-blurred { filter: blur(8px); pointer-events: none; user-select: none; }
        .cat-chip { transition: all 0.2s ease; }
        .cat-chip:hover { background-color: var(--primary) !important; color: #ffffff !important; border-color: var(--primary) !important; transform: translateY(-1px); }
        .title-hover:hover { color: var(--primary) !important; }
        @media (max-width: 992px) {
          .hero-visual-desktop { display: none !important; }
          .container > [style*="grid-template-columns: 1fr 1fr"] { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
