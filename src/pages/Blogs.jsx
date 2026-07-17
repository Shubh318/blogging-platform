import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { blogService } from '../firebase/blogService';
import BlogCard from '../components/BlogCard';
import BackToTop from '../components/BackToTop';
import { 
  Search, ListFilter, ChevronDown, FilterX, Sparkles, Laptop, 
  GraduationCap, Rocket, Code, Bot, Newspaper, Plane, 
  Heart, Flame, Briefcase, Film, Coffee, X
} from 'lucide-react';

const FILTER_CATEGORIES = [
  { name: 'Technology', slug: 'technology' },
  { name: 'Education', slug: 'education' },
  { name: 'Career', slug: 'career' },
  { name: 'Coding', slug: 'coding' },
  { name: 'AI', slug: 'ai' },
  { name: 'News', slug: 'news' },
  { name: 'Travel', slug: 'travel' },
  { name: 'Health', slug: 'health' },
  { name: 'Motivation', slug: 'motivation' },
  { name: 'Business', slug: 'business' },
  { name: 'Entertainment', slug: 'entertainment' },
  { name: 'Lifestyle', slug: 'lifestyle' }
];

const SORT_OPTIONS = [
  { value: 'latest', label: 'Latest' },
  { value: 'trending', label: 'Trending' },
  { value: 'views', label: 'Most Viewed' },
  { value: 'likes', label: 'Most Liked' },
  { value: 'comments', label: 'Most Commented' },
  { value: 'alphabetical', label: 'A-Z' }
];

const getCategoryIcon = (catName, isActive) => {
  const color = isActive ? '#ffffff' : 'var(--text-secondary)';
  switch (catName) {
    case 'Technology': return <Laptop size={14} style={{ color }} />;
    case 'Education': return <GraduationCap size={14} style={{ color }} />;
    case 'Career': return <Rocket size={14} style={{ color }} />;
    case 'Coding': return <Code size={14} style={{ color }} />;
    case 'AI': return <Bot size={14} style={{ color }} />;
    case 'News': return <Newspaper size={14} style={{ color }} />;
    case 'Travel': return <Plane size={14} style={{ color }} />;
    case 'Health': return <Heart size={14} style={{ color }} />;
    case 'Motivation': return <Flame size={14} style={{ color }} />;
    case 'Business': return <Briefcase size={14} style={{ color }} />;
    case 'Entertainment': return <Film size={14} style={{ color }} />;
    case 'Lifestyle': return <Coffee size={14} style={{ color }} />;
    default: return <Sparkles size={14} style={{ color }} />;
  }
};

export default function Blogs() {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Parse Query Parameters
  const getQueryParams = () => {
    const params = new URLSearchParams(location.search);
    return {
      category: params.get('category') || '',
      search: params.get('search') || '',
      tag: params.get('tag') || '',
      sortBy: params.get('sortBy') || 'latest'
    };
  };

  const { category, search, tag, sortBy } = getQueryParams();
  
  const [blogs, setBlogs] = useState([]);
  const [allBlogs, setAllBlogs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState(search);
  const [sortDropdownOpen, setSortDropdownOpen] = useState(false);

  // Load Categories & Filtered blogs
  useEffect(() => {
    async function loadFilteredData() {
      setLoading(true);
      try {
        const [filteredBlogs, allCats, totalBlogs] = await Promise.all([
          blogService.getBlogs({
            category,
            search,
            tag,
            sortBy
          }),
          blogService.getCategories(),
          blogService.getBlogs()
        ]);
        setBlogs(filteredBlogs);
        setCategories(allCats);
        setAllBlogs(totalBlogs);
      } catch (err) {
        console.error("Explore page load error:", err);
      } finally {
        setLoading(false);
      }
    }
    loadFilteredData();
  }, [category, search, tag, sortBy]);

  // Sync Search Input with Query Parameter change
  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  // Close dropdown on click outside
  useEffect(() => {
    const handleOutsideClick = () => {
      setSortDropdownOpen(false);
    };
    window.addEventListener('click', handleOutsideClick);
    return () => window.removeEventListener('click', handleOutsideClick);
  }, []);

  // Update URL Query Parameters
  const updateQuery = (key, value) => {
    const params = new URLSearchParams(location.search);
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    // If updating category or search, reset page offset/tag if needed
    if (key === 'category' || key === 'search') {
      params.delete('tag');
    }
    navigate(`/blogs?${params.toString()}`);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateQuery('search', searchInput);
  };

  // Get active sort option for visual display
  const activeSortOption = SORT_OPTIONS.find(opt => opt.value === sortBy) || SORT_OPTIONS[0];
  const showClearButton = category || search || sortBy !== 'latest';

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem 4rem' }}>
      
      {/* Page Title & More Categories Redirect link */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'flex-end', 
        marginBottom: '2.5rem',
        flexWrap: 'wrap',
        gap: '1.5rem'
      }}>
        <div>
          <h1 style={{ 
            fontSize: '2.5rem', 
            fontWeight: 800, 
            fontFamily: 'var(--font-heading)',
            color: 'var(--text-primary)',
            letterSpacing: '-0.5px',
            marginBottom: '0.5rem'
          }}>
            Explore by Category
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>
            Choose a topic, search stories, and discover blogs that match your interest.
          </p>
        </div>
        
        <Link 
          to="/categories" 
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.55rem 1.25rem',
            borderRadius: '9999px',
            fontSize: '0.88rem',
            fontWeight: 700,
            cursor: 'pointer',
            transition: 'all 0.25s ease',
            background: 'var(--glass-bg)',
            color: 'var(--text-primary)',
            border: '1px solid rgba(34, 211, 238, 0.4)',
            boxShadow: 'var(--shadow-sm)',
            textDecoration: 'none'
          }}
          className="more-categories-btn"
        >
          <span>More Categories →</span>
        </Link>
      </div>

      {/* Control Panel: Search, Category Filters, Custom sort dropdown */}
      <div className="glass" style={{
        padding: '2rem',
        marginBottom: '2.5rem',
        borderRadius: '24px',
        border: '1px solid var(--border-color)',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.25rem',
        boxShadow: 'var(--shadow-md)'
      }}>
        {/* Category Selection Pills Row */}
        <div style={{ 
          display: 'flex', 
          flexWrap: 'wrap', 
          gap: '0.75rem', 
          width: '100%', 
          alignItems: 'center'
        }}>
          {/* All Categories Pill */}
          <button
            onClick={() => updateQuery('category', '')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.55rem 1.1rem',
              borderRadius: '9999px',
              fontSize: '0.82rem',
              fontWeight: 700,
              cursor: 'pointer',
              background: !category ? 'linear-gradient(135deg, var(--primary), var(--accent-cyan))' : 'var(--bg-tertiary)',
              color: !category ? '#ffffff' : 'var(--text-secondary)',
              border: !category ? '1px solid transparent' : '1px solid var(--border-color)',
              boxShadow: !category ? '0 4px 15px rgba(37, 99, 235, 0.45)' : 'none'
            }}
            className={`category-pill-btn ${!category ? 'active' : ''}`}
          >
            <Sparkles size={14} style={{ color: !category ? '#ffffff' : 'var(--text-secondary)' }} />
            <span>All Categories</span>
            <span style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '50%',
              width: '20px',
              height: '20px',
              fontSize: '0.7rem',
              fontWeight: 700,
              background: !category ? 'rgba(255, 255, 255, 0.2)' : 'var(--border-color)',
              color: !category ? '#ffffff' : 'var(--text-secondary)',
              marginLeft: '4px'
            }}>
              {allBlogs.length}
            </span>
          </button>
          
          {/* Individual Category Pills */}
          {FILTER_CATEGORIES.map(cat => {
            const isActive = category === cat.slug;
            const count = allBlogs.filter(b => b.category.toLowerCase() === cat.name.toLowerCase()).length;
            const iconElement = getCategoryIcon(cat.name, isActive);
            
            return (
              <button
                key={cat.slug}
                onClick={() => updateQuery('category', cat.slug)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.55rem 1.1rem',
                  borderRadius: '9999px',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  background: isActive ? 'linear-gradient(135deg, var(--primary), var(--accent-cyan))' : 'var(--bg-tertiary)',
                  color: isActive ? '#ffffff' : 'var(--text-secondary)',
                  border: isActive ? '1px solid transparent' : '1px solid var(--border-color)',
                  boxShadow: isActive ? '0 4px 15px rgba(37, 99, 235, 0.45)' : 'none'
                }}
                className={`category-pill-btn ${isActive ? 'active' : ''}`}
              >
                {iconElement}
                <span>{cat.name}</span>
                <span style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '50%',
                  width: '20px',
                  height: '20px',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  background: isActive ? 'rgba(255, 255, 255, 0.2)' : 'var(--border-color)',
                  color: isActive ? '#ffffff' : 'var(--text-secondary)',
                  marginLeft: '4px'
                }}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search, Sort and Clear Filters Bottom Row */}
        <div style={{ 
          display: 'flex', 
          width: '100%', 
          alignItems: 'center', 
          gap: '1rem',
          flexWrap: 'wrap',
          marginTop: '0.5rem'
        }}>
          {/* Search bar input with clear button and focus ring */}
          <form onSubmit={handleSearchSubmit} style={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: 'rgba(11, 16, 32, 0.35)',
            border: '1px solid var(--border-color)',
            borderRadius: '9999px',
            padding: '0.55rem 1.25rem',
            flexGrow: 1,
            minWidth: '280px',
            transition: 'all 0.25s ease',
            position: 'relative'
          }} className="search-input-form-wrapper">
            <Search size={16} style={{ color: 'var(--text-secondary)', marginRight: '0.6rem' }} />
            <input
              type="text"
              placeholder="Search blogs, writers, tags, or topics..."
              style={{ 
                width: '100%', 
                fontSize: '0.88rem', 
                border: 'none', 
                background: 'none', 
                outline: 'none', 
                color: 'var(--text-primary)' 
              }}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  updateQuery('search', '');
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: '2px',
                  display: 'flex',
                  alignItems: 'center',
                  marginLeft: '0.4rem'
                }}
              >
                <X size={14} />
              </button>
            )}
          </form>

          {/* Custom Sorting Dropdown select pill */}
          <div style={{ position: 'relative' }} onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setSortDropdownOpen(!sortDropdownOpen)}
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '0.5rem', 
                backgroundColor: 'rgba(11, 16, 32, 0.35)', 
                border: '1px solid var(--border-color)', 
                borderRadius: '9999px', 
                padding: '0.55rem 1.25rem',
                cursor: 'pointer',
                fontSize: '0.88rem',
                fontWeight: 600,
                color: 'var(--text-secondary)',
                transition: 'all 0.2s',
                outline: 'none'
              }}
              className="custom-sort-btn"
            >
              <ListFilter size={14} style={{ color: 'var(--text-secondary)' }} />
              <span>Sort: {activeSortOption.label}</span>
              <ChevronDown 
                size={14} 
                style={{ 
                  color: 'var(--text-secondary)',
                  transform: sortDropdownOpen ? 'rotate(180deg)' : 'none',
                  transition: 'transform 0.2s'
                }} 
              />
            </button>

            {sortDropdownOpen && (
              <div 
                className="glass"
                style={{
                  position: 'absolute',
                  top: '110%',
                  left: 0,
                  width: '200px',
                  borderRadius: '12px',
                  border: '1px solid var(--border-color)',
                  boxShadow: 'var(--shadow-lg)',
                  padding: '0.4rem 0',
                  zIndex: 50,
                  animation: 'fadeIn 0.15s ease-out'
                }}
              >
                {SORT_OPTIONS.map(opt => {
                  const isSelected = opt.value === sortBy;
                  return (
                    <button
                      key={opt.value}
                      onClick={() => {
                        updateQuery('sortBy', opt.value);
                        setSortDropdownOpen(false);
                      }}
                      style={{
                        display: 'block',
                        width: '100%',
                        textAlign: 'left',
                        padding: '0.6rem 1.25rem',
                        fontSize: '0.85rem',
                        fontWeight: isSelected ? 700 : 500,
                        color: isSelected ? 'var(--primary)' : 'var(--text-secondary)',
                        background: isSelected ? 'var(--primary-light)' : 'none',
                        border: 'none',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                      className="sort-dropdown-item"
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Clear Filters text button */}
          {showClearButton && (
            <button
              onClick={() => {
                navigate('/blogs');
                setSearchInput('');
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
                fontSize: '0.88rem',
                fontWeight: 600,
                background: 'none',
                border: 'none',
                padding: '0.55rem 1rem',
                borderRadius: '9999px',
                transition: 'all 0.2s',
                marginLeft: 'auto'
              }}
              className="clear-filters-btn"
            >
              <FilterX size={15} style={{ color: 'var(--text-secondary)' }} />
              <span>Clear Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Blogs Results Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '6rem 0', color: 'var(--text-muted)' }}>
          <h3>Loading matching blogs...</h3>
        </div>
      ) : (
        <>
          {blogs.length > 0 ? (
            <div className="grid grid-3">
              {blogs.map(blog => (
                <div key={blog.blogId} style={{ height: '390px' }}>
                  <BlogCard blog={blog} />
                </div>
              ))}
            </div>
          ) : (
            <div className="glass" style={{
              textAlign: 'center',
              padding: '5rem 2rem',
              borderRadius: '16px'
            }}>
              <h3 style={{ marginBottom: '0.5rem' }}>No Blogs Found</h3>
              <p style={{ color: 'var(--text-secondary)' }}>
                We couldn't find any blogs matching your criteria. Try adjusting your filters or search terms.
              </p>
              <button 
                onClick={() => { navigate('/blogs'); setSearchInput(''); }} 
                className="btn btn-primary btn-sm"
                style={{ marginTop: '1.5rem' }}
              >
                Reset All Filters
              </button>
            </div>
          )}
        </>
      )}

      <style>{`
        .category-pill-btn {
          transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease, background 0.2s ease, color 0.2s ease !important;
        }
        .category-pill-btn:not(.active):hover {
          background: var(--bg-secondary) !important;
          color: var(--text-primary) !important;
          border-color: var(--accent-cyan) !important;
          box-shadow: 0 0 10px rgba(34, 211, 238, 0.25) !important;
          transform: translateY(-2px);
        }
        .more-categories-btn {
          transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease, background 0.2s ease !important;
        }
        .more-categories-btn:hover {
          border-color: var(--accent-cyan) !important;
          box-shadow: 0 0 15px rgba(34, 211, 238, 0.35) !important;
          transform: translateY(-2px);
          background-color: var(--bg-secondary) !important;
        }
        .search-input-form-wrapper:focus-within {
          border-color: var(--accent-cyan) !important;
          box-shadow: 0 0 10px rgba(34, 211, 238, 0.3) !important;
        }
        .custom-sort-btn:hover {
          border-color: var(--accent-cyan) !important;
          box-shadow: 0 0 10px rgba(34, 211, 238, 0.25) !important;
          color: var(--text-primary) !important;
        }
        .sort-dropdown-item:hover {
          background-color: var(--bg-tertiary) !important;
          color: var(--text-primary) !important;
        }
        .clear-filters-btn:hover {
          color: var(--primary) !important;
        }
        .clear-filters-btn:hover svg {
          color: var(--primary) !important;
        }
      `}</style>
      
      <BackToTop />
    </div>
  );
}
