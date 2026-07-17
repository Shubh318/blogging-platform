import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { blogService } from '../firebase/blogService';
import { useAuth } from '../hooks/useAuth';
import BlogCard from '../components/BlogCard';
import { 
  FolderOpen, Search, Cpu, GraduationCap, Briefcase, Code, Sparkles, 
  Newspaper, Compass, Heart, Flame, TrendingUp, Film, Coffee, Check, Plus, ArrowRight, BookOpen
} from 'lucide-react';

const CATEGORY_ICONS = {
  'Technology': <Cpu size={22} />,
  'Education': <GraduationCap size={22} />,
  'Career': <Briefcase size={22} />,
  'Coding': <Code size={22} />,
  'AI': <Sparkles size={22} />,
  'News': <Newspaper size={22} />,
  'Travel': <Compass size={22} />,
  'Health': <Heart size={22} />,
  'Motivation': <Flame size={22} />,
  'Business': <TrendingUp size={22} />,
  'Entertainment': <Film size={22} />,
  'Lifestyle': <Coffee size={22} />
};

export default function Categories() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [categories, setCategories] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [followedCategories, setFollowedCategories] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCategoryHubData() {
      try {
        const [allCats, allBlogs] = await Promise.all([
          blogService.getCategories(),
          blogService.getBlogs()
        ]);
        setCategories(allCats);
        setBlogs(allBlogs);
        if (user) {
          const follows = JSON.parse(localStorage.getItem('bv_followed_categories') || '{}');
          setFollowedCategories(follows[user.uid] || {});
        }
      } catch (err) {
        console.error("Categories hub load error:", err);
      } finally {
        setLoading(false);
      }
    }
    loadCategoryHubData();
  }, [user]);

  const handleFollowCategory = (catSlug) => {
    if (!user) {
      alert("Sign in to follow categories.");
      return;
    }
    const allFollows = JSON.parse(localStorage.getItem('bv_followed_categories') || '{}');
    const userFollows = { ...(allFollows[user.uid] || {}) };
    const isFollowing = !userFollows[catSlug];
    userFollows[catSlug] = isFollowing;
    allFollows[user.uid] = userFollows;
    localStorage.setItem('bv_followed_categories', JSON.stringify(allFollows));
    setFollowedCategories(userFollows);
  };

  const getBlogsByCategory = (catName) => {
    return blogs.filter(b => b.category.toLowerCase() === catName.toLowerCase()).slice(0, 3);
  };

  const getBlogCount = (catName) => {
    return blogs.filter(b => b.category.toLowerCase() === catName.toLowerCase()).length;
  };

  const filteredCategories = categories.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalBlogs = blogs.length;
  const totalCategories = categories.length;

  return (
    <div style={{ paddingBottom: '4rem' }}>
      
      {/* ═══════════════════════════════════════════════════════ */}
      {/* HEADER SECTION                                         */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section style={{
        padding: '3.5rem 0 2.5rem',
        background: 'var(--hero-gradient)',
        borderBottom: '1px solid var(--border-color)'
      }}>
        <div className="container">
          <span className="badge badge-primary" style={{ marginBottom: '0.75rem', letterSpacing: '1.5px', fontSize: '0.72rem' }}>
            BLOGVERSE HUB
          </span>
          <h1 className="section-heading" style={{
            fontSize: 'clamp(1.8rem, 4vw, 2.5rem)',
            marginBottom: '0.5rem',
            letterSpacing: '-1px'
          }}>
            Explore Topics That Match Your Curiosity
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', maxWidth: '560px', marginBottom: '2rem', lineHeight: 1.6 }}>
            Browse blogs by specialized interests. Currently tracking <strong>{totalCategories}</strong> active topic hubs with <strong>{totalBlogs}</strong> published articles.
          </p>

          {/* Search + Stats row */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem' }}>
            <div style={{
              display: 'flex', alignItems: 'center',
              backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)',
              borderRadius: '25px', padding: '0.6rem 1.1rem', maxWidth: '400px', width: '100%',
              boxShadow: 'var(--shadow-sm)'
            }}>
              <Search size={18} className="text-muted" style={{ marginRight: '0.6rem' }} />
              <input
                type="text"
                placeholder="Search topic hubs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ width: '100%', border: 'none', background: 'none', outline: 'none', color: 'var(--text-primary)', fontSize: '0.9rem' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '2rem' }}>
              <div style={{ textAlign: 'center' }}>
                <p style={{ fontSize: '1.3rem', fontWeight: 900, color: 'var(--primary)', fontFamily: 'var(--font-heading)' }}>{totalCategories}</p>
                <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Categories</p>
              </div>
              <div style={{ textAlign: 'center' }}>
                <p style={{ fontSize: '1.3rem', fontWeight: 900, color: 'var(--primary)', fontFamily: 'var(--font-heading)' }}>{totalBlogs}</p>
                <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Articles</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '5rem 0', color: 'var(--text-muted)' }}>
          <h3>Loading category hubs...</h3>
        </div>
      ) : (
        <>
          {/* ═══════════════════════════════════════════════════════ */}
          {/* CATEGORY CARDS GRID (Quick Access)                    */}
          {/* ═══════════════════════════════════════════════════════ */}
          <section className="container" style={{ marginTop: '3rem' }}>
            <h2 className="section-heading" style={{ fontSize: '1.4rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FolderOpen size={20} className="text-primary" />
              Quick Access
            </h2>
            
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
              gap: '1rem'
            }}>
              {filteredCategories.map(cat => {
                const isFollowing = followedCategories[cat.slug];
                const count = getBlogCount(cat.name);
                return (
                  <div 
                    key={cat.categoryId} 
                    className="glass"
                    style={{
                      padding: '1.25rem',
                      borderRadius: '14px',
                      cursor: 'pointer',
                      transition: 'transform 280ms ease, box-shadow 280ms ease'
                    }}
                    onClick={() => navigate(`/blogs?category=${cat.slug}`)}
                    onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = 'var(--shadow-lg)'; }}
                    onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                      <div style={{
                        padding: '0.5rem', borderRadius: '10px',
                        backgroundColor: 'var(--primary-light)', color: 'var(--primary)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                      }}>
                        {CATEGORY_ICONS[cat.name] || <FolderOpen size={20} />}
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleFollowCategory(cat.slug); }}
                        className={isFollowing ? 'btn btn-secondary btn-sm' : 'btn btn-primary btn-sm'}
                        style={{ padding: '0.2rem 0.5rem', fontSize: '0.68rem', gap: '0.15rem', borderRadius: '12px' }}
                      >
                        {isFollowing ? <Check size={10} /> : <Plus size={10} />}
                        {isFollowing ? 'Following' : 'Follow'}
                      </button>
                    </div>
                    <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.2rem' }}>{cat.name}</h3>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>{count} articles</p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ═══════════════════════════════════════════════════════ */}
          {/* CATEGORY ROWS (Each with 3 Blog Previews)             */}
          {/* ═══════════════════════════════════════════════════════ */}
          <section className="container" style={{ marginTop: '4rem' }}>
            <h2 className="section-heading" style={{ fontSize: '1.4rem', marginBottom: '2.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <BookOpen size={20} className="text-primary" />
              Featured Topic Feeds
            </h2>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '3.5rem' }}>
              {filteredCategories.map(cat => {
                const catBlogs = getBlogsByCategory(cat.name);
                const totalCount = getBlogCount(cat.name);
                if (catBlogs.length === 0) return null;
                const isFollowing = followedCategories[cat.slug];
                
                return (
                  <div key={cat.categoryId} className="category-section">
                    {/* Category Row Header */}
                    <div style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      marginBottom: '1.5rem', paddingBottom: '1rem',
                      borderBottom: '1px solid var(--border-color)'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{
                          padding: '0.5rem', borderRadius: '10px',
                          backgroundColor: 'var(--primary-light)', color: 'var(--primary)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}>
                          {CATEGORY_ICONS[cat.name] || <FolderOpen size={20} />}
                        </div>
                        <div>
                          <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>{cat.name}</h3>
                          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>
                            {cat.description.length > 80 ? cat.description.substring(0, 80) + '...' : cat.description}
                          </p>
                        </div>
                      </div>
                      
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600 }}>{totalCount} articles</span>
                        <button
                          onClick={() => handleFollowCategory(cat.slug)}
                          className={isFollowing ? 'btn btn-secondary btn-sm' : 'btn btn-primary btn-sm'}
                          style={{ padding: '0.3rem 0.7rem', fontSize: '0.75rem', gap: '0.2rem', borderRadius: '15px' }}
                        >
                          {isFollowing ? <Check size={12} /> : <Plus size={12} />}
                          {isFollowing ? 'Following' : 'Follow'}
                        </button>
                        <Link 
                          to={`/blogs?category=${cat.slug}`} 
                          className="btn btn-secondary btn-sm"
                          style={{ gap: '0.25rem', fontSize: '0.78rem', borderRadius: '15px' }}
                        >
                          More <ArrowRight size={14} />
                        </Link>
                      </div>
                    </div>

                    {/* Blog Preview Cards */}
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
        </>
      )}

      <style>{`
        .title-hover:hover { color: var(--primary) !important; }
        @media (max-width: 768px) {
          .category-section > div:last-child {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
