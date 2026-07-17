import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageSquare, Eye, ArrowRight, Bookmark } from 'lucide-react';

export default function BlogCard({ blog, featured = false, variant = 'standard' }) {
  const formattedDate = new Date(blog.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  // ─── FEATURED (horizontal hero card) ───
  if (featured) {
    return (
      <div className="glass blog-card blog-card-featured animate-fade-in" style={{
        display: 'flex',
        flexDirection: 'row',
        overflow: 'hidden',
        minHeight: '340px',
        marginBottom: '2.5rem',
        borderRadius: '16px'
      }}>
        <div className="card-image-wrapper" style={{ flex: '1.2 1 0', position: 'relative' }}>
          <img 
            src={blog.coverImageUrl} 
            alt={blog.title} 
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            className="card-image"
          />
          <div style={{ position: 'absolute', top: '1rem', left: '1rem' }}>
            <span className="badge badge-primary" style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}>{blog.category}</span>
          </div>
        </div>

        <div style={{
          flex: '1 1 0',
          padding: '2.5rem',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <img 
              src={blog.author?.photoURL} 
              alt={blog.author?.name} 
              style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }}
            />
            <div>
              <p style={{ fontWeight: 600, fontSize: '0.85rem' }}>{blog.author?.name}</p>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{formattedDate}</p>
            </div>
          </div>

          <Link to={`/blog/${blog.slug}`}>
            <h2 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '1.8rem',
              fontWeight: 800,
              lineHeight: 1.2,
              letterSpacing: '-0.5px',
              marginBottom: '1rem',
              color: 'var(--text-primary)'
            }} className="title-hover">
              {blog.title}
            </h2>
          </Link>

          <p style={{
            color: 'var(--text-secondary)',
            fontSize: '0.95rem',
            lineHeight: 1.6,
            marginBottom: '1.5rem',
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden'
          }}>
            {blog.shortDescription}
          </p>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: 'auto',
            paddingTop: '1rem',
            borderTop: '1px solid var(--border-color)'
          }}>
            <div style={{ display: 'flex', gap: '1.25rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Heart size={14} /> {blog.likesCount}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><MessageSquare size={14} /> {blog.commentsCount}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Eye size={14} /> {blog.viewsCount}</span>
            </div>
            
            <Link to={`/blog/${blog.slug}`} className="btn btn-secondary btn-sm" style={{ gap: '0.25rem' }}>
              Read Post <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        <style>{`
          .blog-card-featured { flex-direction: row; }
          @media (max-width: 768px) {
            .blog-card-featured { flex-direction: column !important; }
            .blog-card-featured > div { flex: none !important; width: 100% !important; }
            .blog-card-featured .card-image { height: 200px !important; }
          }
        `}</style>
      </div>
    );
  }

  // ─── HORIZONTAL variant (full-width row card) ───
  if (variant === 'horizontal') {
    return (
      <div className="glass blog-card animate-fade-in" style={{
        display: 'flex',
        flexDirection: 'row',
        overflow: 'hidden',
        borderRadius: '14px',
        height: '100%',
        minHeight: '180px'
      }}>
        <div className="card-image-wrapper" style={{ width: '280px', minWidth: '280px', position: 'relative' }}>
          <img 
            src={blog.coverImageUrl} 
            alt={blog.title} 
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            className="card-image"
          />
          <div style={{ position: 'absolute', top: '0.75rem', left: '0.75rem' }}>
            <span className="badge badge-primary">{blog.category}</span>
          </div>
        </div>

        <div style={{
          padding: '1.5rem',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          flexGrow: 1,
          minWidth: 0
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem' }}>
            <img src={blog.author?.photoURL} alt={blog.author?.name} style={{ width: '22px', height: '22px', borderRadius: '50%', objectFit: 'cover' }} />
            <span style={{ fontWeight: 600, fontSize: '0.78rem' }}>{blog.author?.name}</span>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>· {formattedDate}</span>
          </div>

          <Link to={`/blog/${blog.slug}`}>
            <h3 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '1.2rem',
              fontWeight: 700,
              lineHeight: 1.3,
              letterSpacing: '-0.3px',
              marginBottom: '0.4rem',
              color: 'var(--text-primary)'
            }} className="title-hover">
              {blog.title}
            </h3>
          </Link>

          <p style={{
            color: 'var(--text-secondary)',
            fontSize: '0.85rem',
            lineHeight: 1.55,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            marginBottom: '0.75rem'
          }}>
            {blog.shortDescription}
          </p>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: 'auto',
            fontSize: '0.75rem',
            color: 'var(--text-muted)'
          }}>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}><Heart size={12} /> {blog.likesCount}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}><MessageSquare size={12} /> {blog.commentsCount}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}><Eye size={12} /> {blog.viewsCount}</span>
            </div>
            <Link to={`/blog/${blog.slug}`} style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', fontWeight: 600, color: 'var(--primary)' }}>
              Read <ArrowRight size={12} />
            </Link>
          </div>
        </div>

        <style>{`
          @media (max-width: 768px) {
            .blog-card { flex-direction: column !important; }
            .blog-card .card-image-wrapper { width: 100% !important; min-width: 100% !important; height: 180px; }
          }
        `}</style>
      </div>
    );
  }

  // ─── LARGE variant (tall vertical card for magazine layout) ───
  if (variant === 'large') {
    return (
      <div className="glass blog-card animate-fade-in" style={{
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        borderRadius: '14px',
        height: '100%',
        position: 'relative'
      }}>
        <div className="card-image-wrapper" style={{ position: 'relative', height: '55%', minHeight: '200px', overflow: 'hidden' }}>
          <img 
            src={blog.coverImageUrl} 
            alt={blog.title} 
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            className="card-image"
          />
          <div style={{ position: 'absolute', top: '0.75rem', left: '0.75rem' }}>
            <span className="badge badge-primary">{blog.category}</span>
          </div>
          <button style={{
            position: 'absolute', top: '0.75rem', right: '0.75rem',
            background: 'rgba(0,0,0,0.45)', border: 'none', borderRadius: '6px',
            padding: '0.3rem', cursor: 'pointer', color: '#fff', display: 'flex'
          }}>
            <Bookmark size={14} />
          </button>
        </div>

        <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <img src={blog.author?.photoURL} alt={blog.author?.name} style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover' }} />
            <div>
              <p style={{ fontWeight: 600, fontSize: '0.8rem' }}>{blog.author?.name}</p>
              <p style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>{formattedDate}</p>
            </div>
          </div>

          <Link to={`/blog/${blog.slug}`}>
            <h3 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '1.35rem',
              fontWeight: 700,
              lineHeight: 1.25,
              letterSpacing: '-0.3px',
              marginBottom: '0.6rem',
              color: 'var(--text-primary)'
            }} className="title-hover">
              {blog.title}
            </h3>
          </Link>

          <p style={{
            color: 'var(--text-secondary)',
            fontSize: '0.88rem',
            lineHeight: 1.55,
            marginBottom: '1rem',
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden'
          }}>
            {blog.shortDescription}
          </p>

          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            marginTop: 'auto', paddingTop: '0.75rem',
            borderTop: '1px solid var(--border-color)',
            fontSize: '0.75rem', color: 'var(--text-muted)'
          }}>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}><Heart size={12} /> {blog.likesCount}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}><MessageSquare size={12} /> {blog.commentsCount}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}><Eye size={12} /> {blog.viewsCount}</span>
            </div>
            <Link to={`/blog/${blog.slug}`} style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', fontWeight: 600, color: 'var(--primary)' }}>
              Read <ArrowRight size={12} />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ─── SMALL variant (compact card for magazine right column) ───
  if (variant === 'small') {
    return (
      <div className="glass blog-card animate-fade-in" style={{
        display: 'flex',
        flexDirection: 'row',
        overflow: 'hidden',
        borderRadius: '12px',
        height: '100%'
      }}>
        <div className="card-image-wrapper" style={{ width: '140px', minWidth: '140px', position: 'relative' }}>
          <img 
            src={blog.coverImageUrl} 
            alt={blog.title} 
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            className="card-image"
          />
        </div>

        <div style={{
          padding: '1rem 1.25rem',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          flexGrow: 1,
          minWidth: 0
        }}>
          <span className="badge badge-primary" style={{ alignSelf: 'flex-start', marginBottom: '0.4rem', fontSize: '0.65rem' }}>{blog.category}</span>
          
          <Link to={`/blog/${blog.slug}`}>
            <h4 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '1rem',
              fontWeight: 700,
              lineHeight: 1.3,
              letterSpacing: '-0.2px',
              marginBottom: '0.35rem',
              color: 'var(--text-primary)',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden'
            }} className="title-hover">
              {blog.title}
            </h4>
          </Link>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 'auto' }}>
            <img src={blog.author?.photoURL} alt={blog.author?.name} style={{ width: '18px', height: '18px', borderRadius: '50%', objectFit: 'cover' }} />
            <span style={{ fontWeight: 600 }}>{blog.author?.name}</span>
            <span>·</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.15rem' }}><Eye size={10} /> {blog.viewsCount}</span>
          </div>
        </div>
      </div>
    );
  }

  // ─── STANDARD (default vertical grid card) ───
  return (
    <div className="glass blog-card animate-fade-in" style={{
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      borderRadius: '12px',
      height: '100%',
      position: 'relative'
    }}>
      <div className="card-image-wrapper" style={{ position: 'relative', height: '180px', overflow: 'hidden' }}>
        <img 
          src={blog.coverImageUrl} 
          alt={blog.title} 
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          className="card-image"
        />
        <div style={{ position: 'absolute', top: '0.75rem', left: '0.75rem' }}>
          <span className="badge badge-primary">{blog.category}</span>
        </div>
        <button style={{
          position: 'absolute', top: '0.75rem', right: '0.75rem',
          background: 'rgba(0,0,0,0.45)', border: 'none', borderRadius: '6px',
          padding: '0.25rem', cursor: 'pointer', color: '#fff', display: 'flex'
        }}>
          <Bookmark size={13} />
        </button>
      </div>

      <div style={{
        padding: '1.25rem',
        display: 'flex',
        flexDirection: 'column',
        flexGrow: 1
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
          <img 
            src={blog.author?.photoURL} 
            alt={blog.author?.name} 
            style={{ width: '24px', height: '24px', borderRadius: '50%', objectFit: 'cover' }}
          />
          <div>
            <p style={{ fontWeight: 600, fontSize: '0.75rem' }}>{blog.author?.name}</p>
            <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{formattedDate}</p>
          </div>
        </div>

        <Link to={`/blog/${blog.slug}`}>
          <h3 style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '1.1rem',
            fontWeight: 700,
            lineHeight: 1.3,
            letterSpacing: '-0.2px',
            marginBottom: '0.5rem',
            color: 'var(--text-primary)'
          }} className="title-hover">
            {blog.title}
          </h3>
        </Link>

        <p style={{
          color: 'var(--text-secondary)',
          fontSize: '0.85rem',
          lineHeight: 1.55,
          marginBottom: '1rem',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden'
        }}>
          {blog.shortDescription}
        </p>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: 'auto',
          paddingTop: '0.75rem',
          borderTop: '1px solid var(--border-color)',
          fontSize: '0.75rem',
          color: 'var(--text-muted)'
        }}>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}><Heart size={12} /> {blog.likesCount}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}><MessageSquare size={12} /> {blog.commentsCount}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}><Eye size={12} /> {blog.viewsCount}</span>
          </div>
          
          <Link to={`/blog/${blog.slug}`} style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', fontWeight: 600, color: 'var(--primary)' }}>
            Read <ArrowRight size={12} />
          </Link>
        </div>
      </div>

      <style>{`
        .title-hover:hover {
          color: var(--primary) !important;
        }
      `}</style>
    </div>
  );
}
