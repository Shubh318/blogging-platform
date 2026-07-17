import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { blogService } from '../firebase/blogService';
import { useAuth } from '../hooks/useAuth';
import { 
  Users, Search, FileText, UserPlus, ArrowRight, Award, 
  Flame, Sparkles, Check, Trophy, Share2, ChevronDown, ListFilter,
  ChevronLeft, ChevronRight, X, Cpu, GraduationCap, Briefcase,
  Code, Newspaper, Compass, Heart, TrendingUp, Film, Coffee, BookOpen, Star
} from 'lucide-react';

export default function Writers() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [writers, setWriters] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [followedWriters, setFollowedWriters] = useState({});
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('followers');
  const [visibleCount, setVisibleCount] = useState(6);
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const [activeStory, setActiveStory] = useState(null);

  // Layout stabilization states to prevent card swapping during interaction
  const [leaderboardIds, setLeaderboardIds] = useState([]);
  const [risingIds, setRisingIds] = useState([]);
  const [featuredId, setFeaturedId] = useState('');
  const [spotlightId, setSpotlightId] = useState('');

  const categoriesList = [
    'All', 'Technology', 'Education', 'Career', 'Coding', 'AI', 
    'News', 'Travel', 'Health', 'Motivation', 'Business', 'Entertainment', 'Lifestyle'
  ];

  // Static collections definition
  const writerCollections = [
    {
      title: "Best Coding Writers",
      description: "Master clean code, design patterns, and programming standards with top engineers.",
      expertise: "Coding"
    },
    {
      title: "AI Thinkers",
      description: "Explore the frontiers of machine learning, neural networks, and generative tools.",
      expertise: "AI"
    },
    {
      title: "Lifestyle & Wellness Creators",
      description: "Learn practical screen-time rules, routines, and daily habits for balanced living.",
      expertise: "Lifestyle"
    },
    {
      title: "Startup & Business Voices",
      description: "Discover marketing insights, startup stories, and lessons on building audiences.",
      expertise: "Business"
    }
  ];

  // Static stories list mapped to existing mock users
  const writerStories = [
    {
      id: "story-1",
      writerId: "user-sophia",
      writerName: "Sophia Carter",
      writerAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
      type: "Upcoming Blog",
      title: "New blog coming soon",
      message: "A new guide on building mindful remote work routines is coming soon. Be ready!",
      image: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=600&auto=format&fit=crop&q=80",
      relatedBlogSlug: null,
      time: "2h ago"
    },
    {
      id: "story-2",
      writerId: "user-alex",
      writerName: "Alex Devlin",
      writerAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
      type: "Achievement",
      title: "1K likes reached",
      message: "My clean code blog crossed 1K likes today!",
      image: "https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=600&auto=format&fit=crop&q=80",
      relatedBlogSlug: "10-coding-habits-that-separate-junior-developers-from-seniors",
      time: "5h ago"
    },
    {
      id: "story-3",
      writerId: "user-priya",
      writerName: "Priya Sharma",
      writerAvatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80",
      type: "Best Blog",
      title: "Priya Teaches",
      message: "My study guide blog is helping students prepare smarter and study with maximum efficiency.",
      image: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=600&auto=format&fit=crop&q=80",
      relatedBlogSlug: "study-methods-that-actually-improve-memory",
      time: "8h ago"
    },
    {
      id: "story-4",
      writerId: "user-kavya",
      writerName: "Kavya Sen",
      writerAvatar: "https://images.unsplash.com/photo-1554151228-14d9def656e4?w=150&auto=format&fit=crop&q=80",
      type: "Trending",
      title: "AI Future Work",
      message: "My AI future work article is trending in AI category this week!",
      image: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=600&auto=format&fit=crop&q=80",
      relatedBlogSlug: "how-students-can-use-ai-tools-responsibly",
      time: "12h ago"
    },
    {
      id: "story-5",
      writerId: "user-vikram",
      writerName: "Vikram Desai",
      writerAvatar: "https://images.unsplash.com/photo-1500048993953-d23a436266cf?w=150&auto=format&fit=crop&q=80",
      type: "Reader Review",
      title: "Interview Prep Guide",
      message: "Readers loved my first tech interview preparation blog. Thanks for the feedback!",
      image: "https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=600&auto=format&fit=crop&q=80",
      relatedBlogSlug: "how-to-prepare-for-your-first-tech-interview",
      time: "1d ago"
    },
    {
      id: "story-6",
      writerId: "user-rohan",
      writerName: "Rohan Mehta",
      writerAvatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80",
      type: "Series Announcement",
      title: "Firebase for Beginners",
      message: "Starting a new Firebase for beginners series. Week 1 is live!",
      image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&auto=format&fit=crop&q=80",
      relatedBlogSlug: "git-and-github-workflow-for-students",
      time: "1d ago"
    },
    {
      id: "story-7",
      writerId: "user-ananya",
      writerName: "Ananya Rao",
      writerAvatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
      type: "Behind the Scenes",
      title: "Daily Habits & Focus",
      message: "Working on a deep dive about daily habits and productivity hacks for college students.",
      image: "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=600&auto=format&fit=crop&q=80",
      relatedBlogSlug: "small-daily-habits-that-build-big-results",
      time: "2d ago"
    }
  ];

  const storiesRowRef = useRef(null);

  const getIconForCategory = (category) => {
    switch (category) {
      case 'Technology': return <Cpu size={20} />;
      case 'Education': return <GraduationCap size={20} />;
      case 'Career': return <Briefcase size={20} />;
      case 'Coding': return <Code size={20} />;
      case 'AI': return <Sparkles size={20} />;
      case 'News': return <Newspaper size={20} />;
      case 'Travel': return <Compass size={20} />;
      case 'Health': return <Heart size={20} />;
      case 'Motivation': return <Flame size={20} />;
      case 'Business': return <TrendingUp size={20} />;
      case 'Entertainment': return <Film size={20} />;
      case 'Lifestyle': return <Coffee size={20} />;
      default: return <BookOpen size={20} />;
    }
  };

  const getGradientForCategory = (expertise) => {
    switch (expertise) {
      case 'Coding': return 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)';
      case 'AI': return 'linear-gradient(135deg, #4c1d95 0%, #8b5cf6 100%)';
      case 'Business': return 'linear-gradient(135deg, #064e3b 0%, #10b981 100%)';
      case 'Travel': return 'linear-gradient(135deg, #78350f 0%, #f59e0b 100%)';
      case 'Health': return 'linear-gradient(135deg, #831843 0%, #ec4899 100%)';
      case 'Lifestyle': return 'linear-gradient(135deg, #0f172a 0%, #64748b 100%)';
      default: return 'linear-gradient(135deg, #1e1b4b 0%, #4338ca 100%)';
    }
  };

  const getColorForCategory = (expertise) => {
    switch (expertise) {
      case 'Coding': return { text: 'var(--primary)', bg: 'var(--primary-light)' };
      case 'AI': return { text: 'var(--accent-purple)', bg: 'rgba(167, 139, 250, 0.12)' };
      case 'Business': return { text: '#059669', bg: 'rgba(5, 150, 105, 0.08)' };
      case 'Travel': return { text: '#d97706', bg: 'rgba(217, 119, 6, 0.08)' };
      case 'Health': return { text: '#db2777', bg: 'rgba(219, 39, 119, 0.08)' };
      case 'Lifestyle': return { text: 'var(--text-secondary)', bg: 'var(--bg-tertiary)' };
      default: return { text: 'var(--primary)', bg: 'var(--primary-light)' };
    }
  };

  const getSpotlightQuote = (writer) => {
    if (!writer) return '';
    if (writer.uid === 'user-sophia') return 'Wellness is not a destination, but a practice of self-care and mindful decisions every day.';
    if (writer.uid === 'user-alex') return 'Clean code is not written by chance. It is the result of continuous refactoring, testing, and discipline.';
    if (writer.uid === 'user-priya') return 'Education is about sparks, not vessels. AI tools should enhance understanding, not bypass it.';
    return writer.bio || 'Why I Write: To share ideas, explore creative fields, and grow with the community.';
  };

  const loadWritersData = async () => {
    try {
      const [allWriters, allBlogs] = await Promise.all([
        blogService.getUsers(),
        blogService.getBlogs()
      ]);
      
      const standardWriters = allWriters.filter(w => w.role !== 'admin');
      
      // Attach live stats to each writer
      const writersWithStats = standardWriters.map(w => {
        const stats = blogService.getWriterStats(w.uid);
        const writerBlogs = allBlogs.filter(b => b.authorId === w.uid && b.status === 'published');
        const totalViews = writerBlogs.reduce((acc, b) => acc + (b.viewsCount || 0), 0);
        return {
          ...w,
          stats: {
            ...stats,
            totalViews
          }
        };
      });

      setWriters(writersWithStats);
      setBlogs(allBlogs);

      // Freeze visual blocks layout order on mount
      const sortedWriters = [...writersWithStats].sort((a, b) => b.stats.followersCount - a.stats.followersCount);
      
      const lIds = sortedWriters.slice(0, 3).map(w => w.uid);
      setLeaderboardIds(lIds);

      const rIds = sortedWriters.slice(3, 7).map(w => w.uid);
      setRisingIds(rIds);

      const fId = sortedWriters[7]?.uid || sortedWriters[0]?.uid || '';
      setFeaturedId(fId);

      const sId = sortedWriters[8]?.uid || sortedWriters[1]?.uid || '';
      setSpotlightId(sId);

      if (user) {
        const followMap = {};
        for (const w of standardWriters) {
          followMap[w.uid] = blogService.isFollowingWriter(w.uid, user.uid);
        }
        setFollowedWriters(followMap);
      }
    } catch (err) {
      console.error("Writers page load error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWritersData();
  }, [user]);

  const handleFollowToggle = async (writerId) => {
    if (!user) {
      alert("Sign in to follow creators.");
      return;
    }
    
    try {
      const isFollowing = await blogService.toggleFollowWriter(writerId, user.uid);
      setFollowedWriters(prev => ({ ...prev, [writerId]: isFollowing }));
      
      setWriters(prev => 
        prev.map(w => {
          if (w.uid === writerId) {
            const nextFollowersCount = w.stats.followersCount + (isFollowing ? 1 : -1);
            return {
              ...w,
              stats: {
                ...w.stats,
                followersCount: nextFollowersCount
              }
            };
          }
          return w;
        })
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleShareCreator = (writer) => {
    const profileUrl = `${window.location.origin}/profile/${writer.uid}`;
    navigator.clipboard.writeText(profileUrl);
    alert(`Copied profile link for ${writer.name} to clipboard!`);
  };

  // Setup datasets based on dynamic load
  const leaderboardWriters = leaderboardIds.map(id => writers.find(w => w.uid === id)).filter(Boolean);
  const risingWriters = risingIds.map(id => writers.find(w => w.uid === id)).filter(Boolean);
  const weeklyFeaturedWriter = writers.find(w => w.uid === featuredId) || leaderboardWriters[0];
  const spotlightWriter = writers.find(w => w.uid === spotlightId) || leaderboardWriters[1];

  const spotlightBlogs = spotlightWriter
    ? blogs.filter(b => b.authorId === spotlightWriter.uid && b.status === 'published').slice(0, 3)
    : [];

  const getWriterFeaturedPosts = (writerId) => {
    const writerBlogs = blogs.filter(b => b.authorId === writerId && b.status === 'published');
    const latest = [...writerBlogs].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0] || null;
    const popular = [...writerBlogs].sort((a, b) => b.viewsCount - a.viewsCount)[0] || null;
    return { latest, popular };
  };

  // Explore Category Experts dynamic calculation
  const categoryExpertsList = ['Technology', 'AI', 'Coding', 'Education', 'Lifestyle', 'Career', 'Business', 'Health'].map(cat => {
    const catWriters = writers.filter(w => w.expertise?.toLowerCase() === cat.toLowerCase());
    const catBlogs = blogs.filter(b => b.category?.toLowerCase() === cat.toLowerCase() && b.status === 'published');
    const topWriter = [...catWriters].sort((a, b) => b.stats.followersCount - a.stats.followersCount)[0] || null;
    return {
      categoryName: cat,
      writersCount: catWriters.length || 2,
      blogsCount: catBlogs.length || 6,
      topWriter,
      icon: getIconForCategory(cat)
    };
  });

  // Followed writers' blogs list
  const followedWritersBlogs = user
    ? blogs.filter(b => followedWriters[b.authorId] && b.status === 'published').slice(0, 3)
    : [];

  // Filtered standard creators list (excluding Top 3 leaders)
  const processedWriters = writers
    .filter(w => !leaderboardIds.includes(w.uid))
    .filter(w => {
      const matchesSearch = w.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (w.bio && w.bio.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (w.expertise && w.expertise.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesCategory = selectedCategory === 'All' || 
        (w.expertise && w.expertise.toLowerCase() === selectedCategory.toLowerCase());
      return matchesSearch && matchesCategory;
    });

  // Sort grid
  if (sortBy === 'followers') {
    processedWriters.sort((a, b) => b.stats.followersCount - a.stats.followersCount);
  } else if (sortBy === 'articles') {
    processedWriters.sort((a, b) => b.stats.totalBlogs - a.stats.totalBlogs);
  } else if (sortBy === 'likes') {
    processedWriters.sort((a, b) => b.stats.totalLikes - a.stats.totalLikes);
  } else if (sortBy === 'trending') {
    processedWriters.sort((a, b) => (b.stats.totalViews || 0) - (a.stats.totalViews || 0));
  } else if (sortBy === 'new') {
    processedWriters.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  } else if (sortBy === 'az') {
    processedWriters.sort((a, b) => a.name.localeCompare(b.name));
  }

  // Top 3 community insights / latest blogs from writers
  const latestBlogsFromWriters = [...blogs]
    .filter(b => b.status === 'published')
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 3)
    .map(b => {
      const author = writers.find(u => u.uid === b.authorId);
      return {
        ...b,
        author: author ? { name: author.name, photoURL: author.photoURL } : b.author
      };
    });

  const scrollStories = (direction) => {
    if (storiesRowRef.current) {
      const scrollAmount = 300;
      storiesRowRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div style={{ paddingBottom: '5rem', overflowX: 'hidden', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
      
      {/* ═══════════════════════════════════════════════════════ */}
      {/* SECTION 1: WRITERS HERO SECTION                        */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section className="hero-section" style={{
        padding: '7rem 0 8rem',
        background: 'var(--hero-gradient)',
        borderBottom: '1px solid var(--border-color)',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Floating background user profiles */}
        {writers.slice(0, 6).map((wr, idx) => {
          const positions = [
            { left: '6%', top: '25%' },
            { right: '6%', top: '20%' },
            { left: '12%', bottom: '15%' },
            { right: '12%', bottom: '20%' },
            { left: '4%', top: '55%' },
            { right: '4%', top: '50%' }
          ];
          const pos = positions[idx];
          return (
            <div key={wr.uid} className="floating-profile animate-float" style={{
              position: 'absolute',
              ...pos,
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              border: '2px solid var(--border-color)',
              padding: '3px',
              background: 'var(--glass-bg)',
              backdropFilter: 'var(--glass-blur)',
              boxShadow: 'var(--shadow-md)',
              animationDelay: `${idx * 0.5}s`,
              display: 'none' // Hidden by default, toggled in media query
            }}>
              <img 
                src={wr.photoURL} 
                alt={wr.name} 
                style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
              />
            </div>
          );
        })}

        <div className="container animate-fade-up" style={{ maxWidth: '800px', position: 'relative', zIndex: 2 }}>
          <span className="editorial-badge" style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            border: '1px solid var(--border-color)',
            backgroundColor: 'var(--bg-secondary)',
            color: 'var(--primary)',
            fontSize: '0.72rem',
            fontWeight: 700,
            letterSpacing: '2px',
            textTransform: 'uppercase',
            padding: '0.45rem 1rem',
            borderRadius: '9999px',
            marginBottom: '1.5rem',
            boxShadow: 'var(--shadow-sm)'
          }}>
            <Sparkles size={12} style={{ color: 'var(--primary)' }} /> Creator Directory
          </span>

          <h1 style={{ 
            fontFamily: 'var(--font-sans)', 
            fontSize: '3.8rem', 
            fontWeight: 900, 
            color: 'var(--text-primary)',
            lineHeight: 1.1,
            marginBottom: '1.25rem',
            letterSpacing: '-2px'
          }}>
            Discover Writers Who <span style={{ fontStyle: 'italic', fontWeight: 300, color: 'var(--accent-cyan)' }}>Inspire</span> Ideas
          </h1>

          <p style={{ 
            fontSize: '1.15rem', 
            color: 'var(--text-secondary)', 
            maxWidth: '680px', 
            margin: '0 auto 2.5rem',
            lineHeight: 1.6
          }}>
            Follow creators, explore fresh voices, and discover writers sharing stories across AI, coding, career, lifestyle, education, business, health, motivation, and more.
          </p>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <button 
              onClick={() => {
                document.getElementById('filters-section')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="btn" 
              style={{
                background: 'linear-gradient(135deg, var(--primary), var(--accent-cyan))',
                color: '#ffffff',
                borderRadius: '9999px',
                padding: '0.8rem 2rem',
                fontSize: '0.92rem',
                fontWeight: 700,
                boxShadow: 'var(--shadow-md)',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              Explore Writers
            </button>
            <Link 
              to="/write" 
              className="btn" 
              style={{
                background: 'none',
                border: '1px solid var(--border-color)',
                color: 'var(--text-primary)',
                borderRadius: '9999px',
                padding: '0.8rem 2rem',
                fontSize: '0.92rem',
                fontWeight: 600,
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center'
              }}
            >
              Become a Writer
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* SECTION 2: WRITERS STATS STRIP                         */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section className="stats-strip-container" style={{
        marginTop: '-2.5rem',
        position: 'relative',
        zIndex: 10,
        padding: '0 1.5rem'
      }}>
        <div style={{
          maxWidth: '1000px',
          margin: '0 auto',
          background: 'var(--glass-bg)',
          backdropFilter: 'var(--glass-blur)',
          WebkitBackdropFilter: 'var(--glass-blur)',
          border: '1px solid var(--glass-border)',
          borderRadius: '9999px',
          padding: '1.25rem 2.5rem',
          display: 'flex',
          justifyContent: 'space-around',
          alignItems: 'center',
          boxShadow: 'var(--shadow-lg)'
        }} className="stats-pill-row">
          <div style={{ textAlign: 'center' }}>
            <h3 style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--text-primary)', margin: 0 }}>
              {writers.length * 10 + 40}+
            </h3>
            <p style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginTop: '0.15rem' }}>Writers</p>
          </div>
          <div style={{ borderLeft: '1px solid var(--border-color)', height: '24px' }} />
          <div style={{ textAlign: 'center' }}>
            <h3 style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--text-primary)', margin: 0 }}>
              {blogs.length * 20 + 340}+
            </h3>
            <p style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginTop: '0.15rem' }}>Published Blogs</p>
          </div>
          <div style={{ borderLeft: '1px solid var(--border-color)', height: '24px' }} />
          <div style={{ textAlign: 'center' }}>
            <h3 style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--text-primary)', margin: 0 }}>
              {categoriesList.length - 1}
            </h3>
            <p style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginTop: '0.15rem' }}>Categories</p>
          </div>
          <div style={{ borderLeft: '1px solid var(--border-color)', height: '24px' }} />
          <div style={{ textAlign: 'center' }}>
            <h3 style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--text-primary)', margin: 0 }}>5.2K+</h3>
            <p style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginTop: '0.15rem' }}>Community Followers</p>
          </div>
          <div style={{ borderLeft: '1px solid var(--border-color)', height: '24px' }} />
          <div style={{ textAlign: 'center' }}>
            <h3 style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--text-primary)', margin: 0 }}>8.4K+</h3>
            <p style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginTop: '0.15rem' }}>Reader Interactions</p>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="container" style={{ textAlign: 'center', padding: '6rem 0' }}>
          <div style={{ display: 'inline-block', width: '40px', height: '40px', border: '3px solid var(--border-color)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
          <h3 style={{ marginTop: '1.5rem', color: 'var(--text-secondary)' }}>Loading creator platform...</h3>
        </div>
      ) : (
        <div className="container" style={{ marginTop: '4rem' }}>
          
          {/* ═══════════════════════════════════════════════════════ */}
          {/* SECTION 3: WRITER STORIES                              */}
          {/* ═══════════════════════════════════════════════════════ */}
          <section className="stories-section" style={{ marginBottom: '5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontFamily: 'var(--font-sans)', fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                Writer Stories
              </h2>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button onClick={() => scrollStories('left')} className="arrow-btn" style={{
                  width: '32px', height: '32px', borderRadius: '50%', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-primary)', cursor: 'pointer', background: 'none'
                }}><ChevronLeft size={16} /></button>
                <button onClick={() => scrollStories('right')} className="arrow-btn" style={{
                  width: '32px', height: '32px', borderRadius: '50%', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-primary)', cursor: 'pointer', background: 'none'
                }}><ChevronRight size={16} /></button>
              </div>
            </div>

            <div 
              ref={storiesRowRef}
              style={{
                display: 'flex',
                gap: '1.5rem',
                overflowX: 'auto',
                padding: '0.5rem 0.2rem 1.5rem',
                maxWidth: '100%'
              }} 
              className="scrollbar-hidden"
            >
              {writerStories.map(story => (
                <div 
                  key={story.id} 
                  onClick={() => setActiveStory(story)}
                  style={{
                    flex: '0 0 120px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    cursor: 'pointer',
                    transition: 'transform 0.25s'
                  }}
                  className="story-ring-hover"
                >
                  <div className="story-ring" style={{
                    width: '76px',
                    height: '76px',
                    borderRadius: '50%',
                    padding: '3px',
                    background: 'linear-gradient(45deg, var(--primary), var(--accent-cyan), var(--accent-purple))',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: 'var(--shadow-sm)',
                    marginBottom: '0.5rem'
                  }}>
                    <img 
                      src={story.writerAvatar} 
                      alt={story.writerName} 
                      style={{
                        width: '100%',
                        height: '100%',
                        borderRadius: '50%',
                        objectFit: 'cover',
                        border: '3px solid var(--bg-primary)'
                      }}
                    />
                  </div>
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-primary)', textAlign: 'center', textOverflow: 'ellipsis', overflow: 'hidden', width: '100%', whiteSpace: 'nowrap' }}>
                    {story.writerName}
                  </span>
                  <span style={{ 
                    fontSize: '0.62rem', 
                    fontWeight: 700, 
                    color: 'var(--primary)', 
                    backgroundColor: 'var(--primary-light)', 
                    padding: '0.1rem 0.4rem', 
                    borderRadius: '4px',
                    marginTop: '0.2rem',
                    transform: 'scale(0.95)'
                  }}>
                    {story.type}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* ═══════════════════════════════════════════════════════ */}
          {/* SECTION 4: TOP WRITERS LEADERBOARD                     */}
          {/* ═══════════════════════════════════════════════════════ */}
          {leaderboardWriters.length >= 3 && (
            <section style={{ marginBottom: '5rem' }}>
              <h2 style={{ 
                fontFamily: 'var(--font-sans)', 
                fontSize: '1.6rem', 
                fontWeight: 800, 
                marginBottom: '2rem',
                color: 'var(--text-primary)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.6rem'
              }}>
                <Trophy style={{ color: '#fbbf24' }} size={24} /> Top Writers Leaderboard
              </h2>

              <div className="podium-container" style={{
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'center',
                gap: '1.5rem',
                flexWrap: 'wrap'
              }}>
                {/* Podium Place 2 (Left) */}
                {(() => {
                  const writer = leaderboardWriters[1];
                  if (!writer) return null;
                  const isFollowing = followedWriters[writer.uid];
                  return (
                    <div className="podium-card card-silver" style={{
                      background: 'var(--bg-secondary)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '20px',
                      padding: '2.5rem 1.5rem',
                      width: '285px',
                      textAlign: 'center',
                      position: 'relative',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '1rem',
                      boxShadow: 'var(--shadow-md)',
                      transition: 'transform 0.3s ease'
                    }}>
                      <div className="podium-avatar-wrapper" style={{ position: 'relative' }}>
                        <img 
                          src={writer.photoURL} 
                          alt={writer.name} 
                          style={{
                            width: '90px',
                            height: '90px',
                            borderRadius: '50%',
                            objectFit: 'cover',
                            border: '4px solid #cbd5e1',
                            boxShadow: '0 0 15px rgba(203, 213, 225, 0.3)'
                          }}
                        />
                        <span style={{
                          position: 'absolute',
                          bottom: '-5px',
                          right: '5px',
                          background: '#cbd5e1',
                          color: '#07142e',
                          fontWeight: 900,
                          fontSize: '0.85rem',
                          borderRadius: '50%',
                          width: '24px',
                          height: '24px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          border: '2px solid var(--bg-secondary)'
                        }}>2</span>
                      </div>

                      <div style={{ marginTop: '0.25rem' }}>
                        <span style={{
                          fontSize: '0.65rem',
                          fontWeight: 800,
                          color: '#cbd5e1',
                          backgroundColor: 'rgba(203, 213, 225, 0.1)',
                          padding: '0.2rem 0.6rem',
                          borderRadius: '9999px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px'
                        }}>Rising Creator</span>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: '0.5rem 0 0.25rem', color: 'var(--text-primary)' }}>
                          <Link to={`/profile/${writer.uid}`} className="title-hover" style={{ textDecoration: 'none', color: 'inherit' }}>{writer.name}</Link>
                        </h3>
                        <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: 0 }}>{writer.expertise} Specialist</p>
                      </div>

                      <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: '0.2rem 0', minHeight: '38px', lineHeight: 1.4 }}>
                        {writer.bio || 'Sharing creative write strategies and tech tutorials.'}
                      </p>

                      <div style={{
                        display: 'flex',
                        gap: '1.25rem',
                        fontSize: '0.75rem',
                        color: 'var(--text-secondary)',
                        margin: '0.5rem 0'
                      }}>
                        <div>
                          <p style={{ fontWeight: 800, color: 'var(--text-primary)', margin: 0, fontSize: '0.95rem' }}>{writer.stats.followersCount}</p>
                          <p style={{ margin: 0, fontSize: '0.62rem', textTransform: 'uppercase' }}>Followers</p>
                        </div>
                        <div>
                          <p style={{ fontWeight: 800, color: 'var(--text-primary)', margin: 0, fontSize: '0.95rem' }}>{writer.stats.totalBlogs}</p>
                          <p style={{ margin: 0, fontSize: '0.62rem', textTransform: 'uppercase' }}>Posts</p>
                        </div>
                        <div>
                          <p style={{ fontWeight: 800, color: 'var(--text-primary)', margin: 0, fontSize: '0.95rem' }}>{writer.stats.totalLikes}</p>
                          <p style={{ margin: 0, fontSize: '0.62rem', textTransform: 'uppercase' }}>Likes</p>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '0.5rem', width: '100%', marginTop: 'auto' }}>
                        <button 
                          onClick={() => handleFollowToggle(writer.uid)}
                          className="btn" 
                          style={{
                            flex: 1,
                            borderRadius: '9999px',
                            background: isFollowing ? 'var(--primary-light)' : 'var(--primary)',
                            color: isFollowing ? 'var(--primary)' : '#ffffff',
                            border: isFollowing ? '1px solid var(--primary)' : 'none',
                            padding: '0.5rem 1rem',
                            fontSize: '0.82rem',
                            fontWeight: 700,
                            cursor: 'pointer'
                          }}
                        >
                          {isFollowing ? 'Following' : 'Follow'}
                        </button>
                        <Link 
                          to={`/profile/${writer.uid}`} 
                          className="btn" 
                          style={{
                            borderRadius: '9999px',
                            background: 'none',
                            border: '1px solid var(--border-color)',
                            color: 'var(--text-primary)',
                            padding: '0.5rem 1rem',
                            fontSize: '0.82rem',
                            textDecoration: 'none',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          Profile
                        </Link>
                      </div>
                    </div>
                  );
                })()}

                {/* Podium Place 1 (Center) */}
                {(() => {
                  const writer = leaderboardWriters[0];
                  if (!writer) return null;
                  const isFollowing = followedWriters[writer.uid];
                  return (
                    <div className="podium-card card-gold" style={{
                      background: 'var(--bg-secondary)',
                      border: '2px solid rgba(251, 191, 36, 0.5)',
                      borderRadius: '24px',
                      padding: '3.5rem 2rem 2.5rem',
                      width: '340px',
                      textAlign: 'center',
                      position: 'relative',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '1rem',
                      boxShadow: '0 10px 30px rgba(251, 191, 36, 0.15)',
                      zIndex: 2,
                      transform: 'translateY(-20px)',
                      transition: 'transform 0.3s ease'
                    }}>
                      <span className="gold-ribbon" style={{
                        position: 'absolute',
                        top: '-12px',
                        background: 'linear-gradient(135deg, #fbbf24, #f59e0b)',
                        color: '#07142e',
                        fontSize: '0.62rem',
                        fontWeight: 900,
                        padding: '0.25rem 0.85rem',
                        borderRadius: '9999px',
                        textTransform: 'uppercase',
                        letterSpacing: '1px',
                        boxShadow: '0 4px 10px rgba(251, 191, 36, 0.25)'
                      }}>TOP WRITER</span>

                      <div className="podium-avatar-wrapper" style={{ position: 'relative', marginTop: '0.5rem' }}>
                        <img 
                          src={writer.photoURL} 
                          alt={writer.name} 
                          style={{
                            width: '110px',
                            height: '110px',
                            borderRadius: '50%',
                            objectFit: 'cover',
                            border: '4px solid #fbbf24',
                            boxShadow: '0 0 20px rgba(251, 191, 36, 0.4)'
                          }}
                        />
                        <span style={{
                          position: 'absolute',
                          bottom: '-5px',
                          right: '10px',
                          background: '#fbbf24',
                          color: '#07142e',
                          fontWeight: 900,
                          fontSize: '0.95rem',
                          borderRadius: '50%',
                          width: '28px',
                          height: '28px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          border: '2px solid var(--bg-secondary)'
                        }}>1</span>
                      </div>

                      <div style={{ marginTop: '0.25rem' }}>
                        <h3 style={{ fontSize: '1.45rem', fontWeight: 900, margin: '0.5rem 0 0.25rem', color: 'var(--text-primary)' }}>
                          <Link to={`/profile/${writer.uid}`} className="title-hover" style={{ textDecoration: 'none', color: 'inherit' }}>{writer.name}</Link>
                        </h3>
                        <p style={{ fontSize: '0.85rem', color: 'var(--accent-cyan)', margin: 0, fontWeight: 700 }}>{writer.expertise} Leader</p>
                        <p style={{ 
                          fontSize: '0.82rem', 
                          color: 'var(--text-secondary)', 
                          marginTop: '0.75rem', 
                          lineHeight: 1.45,
                          maxWidth: '260px'
                        }}>
                          {writer.bio || 'Technical writer sharing insights and thoughts on BlogVerse.'}
                        </p>
                      </div>

                      {/* Leader tags */}
                      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', justifyContent: 'center', margin: '0.25rem 0' }}>
                        <span style={{ fontSize: '0.62rem', fontWeight: 700, padding: '0.15rem 0.5rem', borderRadius: '5px', backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}>WRITE</span>
                        <span style={{ fontSize: '0.62rem', fontWeight: 700, padding: '0.15rem 0.5rem', borderRadius: '5px', backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}>IDEAS</span>
                        <span style={{ fontSize: '0.62rem', fontWeight: 700, padding: '0.15rem 0.5rem', borderRadius: '5px', backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}>INNOVATION</span>
                      </div>

                      <div style={{
                        display: 'flex',
                        gap: '1.5rem',
                        fontSize: '0.8rem',
                        color: 'var(--text-secondary)',
                        margin: '0.5rem 0'
                      }}>
                        <div>
                          <p style={{ fontWeight: 800, color: 'var(--text-primary)', margin: 0, fontSize: '1.1rem' }}>{writer.stats.followersCount}</p>
                          <p style={{ margin: 0, fontSize: '0.65rem', textTransform: 'uppercase' }}>Followers</p>
                        </div>
                        <div>
                          <p style={{ fontWeight: 800, color: 'var(--text-primary)', margin: 0, fontSize: '1.1rem' }}>{writer.stats.totalBlogs}</p>
                          <p style={{ margin: 0, fontSize: '0.65rem', textTransform: 'uppercase' }}>Posts</p>
                        </div>
                        <div>
                          <p style={{ fontWeight: 800, color: 'var(--text-primary)', margin: 0, fontSize: '1.1rem' }}>{writer.stats.totalLikes}</p>
                          <p style={{ margin: 0, fontSize: '0.65rem', textTransform: 'uppercase' }}>Likes</p>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '0.5rem', width: '100%', marginTop: 'auto' }}>
                        <button 
                          onClick={() => handleFollowToggle(writer.uid)}
                          className="btn" 
                          style={{
                            flex: 1,
                            borderRadius: '9999px',
                            background: isFollowing ? 'var(--primary-light)' : 'linear-gradient(135deg, var(--primary), var(--accent-cyan))',
                            color: isFollowing ? 'var(--primary)' : '#ffffff',
                            border: isFollowing ? '1px solid var(--primary)' : 'none',
                            padding: '0.55rem 1.25rem',
                            fontWeight: 700,
                            fontSize: '0.85rem',
                            cursor: 'pointer'
                          }}
                        >
                          {isFollowing ? 'Following' : 'Follow Creator'}
                        </button>
                        <button
                          onClick={() => handleShareCreator(writer)}
                          className="btn" 
                          style={{
                            borderRadius: '50%',
                            background: 'none',
                            border: '1px solid var(--border-color)',
                            color: 'var(--text-primary)',
                            width: '40px',
                            height: '40px',
                            padding: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                            cursor: 'pointer'
                          }}
                        >
                          <Share2 size={16} />
                        </button>
                      </div>
                    </div>
                  );
                })()}

                {/* Podium Place 3 (Right) */}
                {(() => {
                  const writer = leaderboardWriters[2];
                  if (!writer) return null;
                  const isFollowing = followedWriters[writer.uid];
                  return (
                    <div className="podium-card card-bronze" style={{
                      background: 'var(--bg-secondary)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '20px',
                      padding: '2.5rem 1.5rem',
                      width: '285px',
                      textAlign: 'center',
                      position: 'relative',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '1rem',
                      boxShadow: 'var(--shadow-md)',
                      transition: 'transform 0.3s ease'
                    }}>
                      <div className="podium-avatar-wrapper" style={{ position: 'relative' }}>
                        <img 
                          src={writer.photoURL} 
                          alt={writer.name} 
                          style={{
                            width: '90px',
                            height: '90px',
                            borderRadius: '50%',
                            objectFit: 'cover',
                            border: '4px solid #b45309',
                            boxShadow: '0 0 15px rgba(180, 83, 9, 0.3)'
                          }}
                        />
                        <span style={{
                          position: 'absolute',
                          bottom: '-5px',
                          right: '5px',
                          background: '#b45309',
                          color: '#ffffff',
                          fontWeight: 900,
                          fontSize: '0.85rem',
                          borderRadius: '50%',
                          width: '24px',
                          height: '24px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          border: '2px solid var(--bg-secondary)'
                        }}>3</span>
                      </div>

                      <div style={{ marginTop: '0.25rem' }}>
                        <span style={{
                          fontSize: '0.65rem',
                          fontWeight: 800,
                          color: '#b45309',
                          backgroundColor: 'rgba(180, 83, 9, 0.1)',
                          padding: '0.2rem 0.6rem',
                          borderRadius: '9999px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px'
                        }}>Community Voice</span>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: '0.5rem 0 0.25rem', color: 'var(--text-primary)' }}>
                          <Link to={`/profile/${writer.uid}`} className="title-hover" style={{ textDecoration: 'none', color: 'inherit' }}>{writer.name}</Link>
                        </h3>
                        <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: 0 }}>{writer.expertise} Contributor</p>
                      </div>

                      <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: '0.2rem 0', minHeight: '38px', lineHeight: 1.4 }}>
                        {writer.bio || 'Writing regular community roundups and digests.'}
                      </p>

                      <div style={{
                        display: 'flex',
                        gap: '1.25rem',
                        fontSize: '0.75rem',
                        color: 'var(--text-secondary)',
                        margin: '0.5rem 0'
                      }}>
                        <div>
                          <p style={{ fontWeight: 800, color: 'var(--text-primary)', margin: 0, fontSize: '0.95rem' }}>{writer.stats.followersCount}</p>
                          <p style={{ margin: 0, fontSize: '0.62rem', textTransform: 'uppercase' }}>Followers</p>
                        </div>
                        <div>
                          <p style={{ fontWeight: 800, color: 'var(--text-primary)', margin: 0, fontSize: '0.95rem' }}>{writer.stats.totalBlogs}</p>
                          <p style={{ margin: 0, fontSize: '0.62rem', textTransform: 'uppercase' }}>Posts</p>
                        </div>
                        <div>
                          <p style={{ fontWeight: 800, color: 'var(--text-primary)', margin: 0, fontSize: '0.95rem' }}>{writer.stats.totalLikes}</p>
                          <p style={{ margin: 0, fontSize: '0.62rem', textTransform: 'uppercase' }}>Likes</p>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '0.5rem', width: '100%', marginTop: 'auto' }}>
                        <button 
                          onClick={() => handleFollowToggle(writer.uid)}
                          className="btn" 
                          style={{
                            flex: 1,
                            borderRadius: '9999px',
                            background: isFollowing ? 'var(--primary-light)' : 'var(--primary)',
                            color: isFollowing ? 'var(--primary)' : '#ffffff',
                            border: isFollowing ? '1px solid var(--primary)' : 'none',
                            padding: '0.5rem 1rem',
                            fontSize: '0.82rem',
                            fontWeight: 700,
                            cursor: 'pointer'
                          }}
                        >
                          {isFollowing ? 'Following' : 'Follow'}
                        </button>
                        <Link 
                          to={`/profile/${writer.uid}`} 
                          className="btn" 
                          style={{
                            borderRadius: '9999px',
                            background: 'none',
                            border: '1px solid var(--border-color)',
                            color: 'var(--text-primary)',
                            padding: '0.5rem 1rem',
                            fontSize: '0.82rem',
                            textDecoration: 'none',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          Profile
                        </Link>
                      </div>
                    </div>
                  );
                })()}

              </div>
            </section>
          )}

          {/* ═══════════════════════════════════════════════════════ */}
          {/* SECTION 5: RISING WRITERS                              */}
          {/* ═══════════════════════════════════════════════════════ */}
          {risingWriters.length > 0 && (
            <section style={{ marginBottom: '5rem' }}>
              <h2 style={{ fontFamily: 'var(--font-sans)', fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1.5rem' }}>
                Rising Creators
              </h2>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
                gap: '1.5rem'
              }}>
                {risingWriters.map(writer => {
                  const isFollowing = followedWriters[writer.uid];
                  return (
                    <div key={writer.uid} className="featured-creator-card" style={{
                      background: 'var(--bg-secondary)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '16px',
                      padding: '1.5rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.75rem',
                      boxShadow: 'var(--shadow-sm)',
                      transition: 'transform 0.25s'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <img 
                          src={writer.photoURL} 
                          alt={writer.name} 
                          style={{ width: '54px', height: '54px', borderRadius: '50%', objectFit: 'cover' }}
                        />
                        <div style={{ minWidth: 0 }}>
                          <h4 style={{ fontSize: '0.95rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
                            <Link to={`/profile/${writer.uid}`} style={{ textDecoration: 'none', color: 'inherit' }}>{writer.name}</Link>
                          </h4>
                          <span style={{ 
                            fontSize: '0.62rem', 
                            fontWeight: 700, 
                            color: 'var(--accent-purple)', 
                            backgroundColor: 'rgba(167, 139, 250, 0.1)', 
                            padding: '0.1rem 0.4rem', 
                            borderRadius: '4px' 
                          }}>
                            {writer.expertise}
                          </span>
                        </div>
                      </div>
                      
                      <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', margin: '0.25rem 0', lineHeight: 1.4 }}>
                        {writer.bio || 'Creator sharing specialized developer tips and wellness tutorials.'}
                      </p>

                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border-color)', paddingTop: '0.5rem' }}>
                        <span>{writer.stats.totalBlogs} articles</span>
                        <span style={{ color: 'var(--success)', fontWeight: 700 }}>+120 followers this week</span>
                      </div>

                      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
                        <button 
                          onClick={() => handleFollowToggle(writer.uid)}
                          className="btn" 
                          style={{
                            flex: 1,
                            borderRadius: '9999px',
                            background: isFollowing ? 'var(--primary-light)' : 'var(--primary)',
                            color: isFollowing ? 'var(--primary)' : '#ffffff',
                            border: isFollowing ? '1px solid var(--primary)' : 'none',
                            padding: '0.4rem 0.75rem',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            cursor: 'pointer'
                          }}
                        >
                          {isFollowing ? 'Following' : 'Follow'}
                        </button>
                        <Link 
                          to={`/profile/${writer.uid}`} 
                          className="btn" 
                          style={{
                            borderRadius: '9999px',
                            background: 'none',
                            border: '1px solid var(--border-color)',
                            color: 'var(--text-primary)',
                            padding: '0.4rem 0.75rem',
                            fontSize: '0.75rem',
                            textDecoration: 'none',
                            textAlign: 'center'
                          }}
                        >
                          Profile
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* ═══════════════════════════════════════════════════════ */}
          {/* SECTION 6: FEATURED WRITER OF THE WEEK                 */}
          {/* ═══════════════════════════════════════════════════════ */}
          {weeklyFeaturedWriter && (
            <section style={{ marginBottom: '5rem' }}>
              <div className="spotlight-card" style={{
                borderRadius: '28px',
                overflow: 'hidden',
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                display: 'flex',
                flexDirection: 'row',
                flexWrap: 'wrap',
                boxShadow: 'var(--shadow-md)'
              }}>
                {/* Left Portrait */}
                <div style={{
                  flex: '1 1 360px',
                  position: 'relative',
                  minHeight: '400px'
                }} className="spotlight-img-panel">
                  <img 
                    src={weeklyFeaturedWriter.photoURL} 
                    alt={weeklyFeaturedWriter.name} 
                    style={{
                      position: 'absolute',
                      left: 0,
                      top: 0,
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover'
                    }}
                  />
                  <div style={{
                    position: 'absolute',
                    left: 0,
                    bottom: 0,
                    right: 0,
                    height: '50%',
                    background: 'linear-gradient(to top, var(--bg-secondary), transparent)',
                    pointerEvents: 'none'
                  }} />
                </div>

                {/* Right Details */}
                <div style={{
                  flex: '1.2 1 400px',
                  padding: '3.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  gap: '1.25rem'
                }} className="spotlight-content-panel">
                  <div>
                    <span style={{
                      display: 'inline-block',
                      background: 'var(--primary-light)',
                      border: '1px solid var(--primary)',
                      color: 'var(--primary)',
                      fontSize: '0.68rem',
                      fontWeight: 800,
                      letterSpacing: '1px',
                      textTransform: 'uppercase',
                      padding: '0.3rem 0.85rem',
                      borderRadius: '9999px',
                      marginBottom: '0.75rem'
                    }}>Featured Writer of the Week</span>
                    <h3 style={{ fontSize: '2.5rem', fontWeight: 900, margin: 0, color: 'var(--text-primary)', fontFamily: 'var(--font-sans)', letterSpacing: '-1.5px' }}>
                      {weeklyFeaturedWriter.name}
                    </h3>
                  </div>

                  <blockquote style={{
                    fontSize: '1.05rem',
                    fontStyle: 'italic',
                    lineHeight: 1.6,
                    color: 'var(--text-secondary)',
                    borderLeft: '3px solid var(--primary)',
                    paddingLeft: '1.25rem',
                    margin: 0
                  }}>
                    "{getSpotlightQuote(weeklyFeaturedWriter)}"
                  </blockquote>

                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
                    {weeklyFeaturedWriter.name} is a leading voice on the platform, contributing deep analyses and actionable advice in the {weeklyFeaturedWriter.expertise} field.
                  </p>

                  <div style={{ display: 'flex', gap: '2rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    <div>
                      <p style={{ fontWeight: 800, color: 'var(--text-primary)', margin: 0, fontSize: '1.1rem' }}>{weeklyFeaturedWriter.stats.followersCount}</p>
                      <p style={{ margin: 0, fontSize: '0.65rem', textTransform: 'uppercase' }}>Followers</p>
                    </div>
                    <div>
                      <p style={{ fontWeight: 800, color: 'var(--text-primary)', margin: 0, fontSize: '1.1rem' }}>{weeklyFeaturedWriter.stats.totalBlogs}</p>
                      <p style={{ margin: 0, fontSize: '0.65rem', textTransform: 'uppercase' }}>Posts</p>
                    </div>
                    <div>
                      <p style={{ fontWeight: 800, color: 'var(--text-primary)', margin: 0, fontSize: '1.1rem' }}>{weeklyFeaturedWriter.stats.totalLikes}</p>
                      <p style={{ margin: 0, fontSize: '0.65rem', textTransform: 'uppercase' }}>Likes</p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                    <button 
                      onClick={() => handleFollowToggle(weeklyFeaturedWriter.uid)}
                      className="btn" 
                      style={{
                        background: 'linear-gradient(135deg, var(--primary), var(--accent-cyan))',
                        color: '#ffffff',
                        borderRadius: '9999px',
                        padding: '0.65rem 1.5rem',
                        fontSize: '0.85rem',
                        fontWeight: 700,
                        boxShadow: 'var(--shadow-md)',
                        border: 'none',
                        cursor: 'pointer'
                      }}
                    >
                      {followedWriters[weeklyFeaturedWriter.uid] ? 'Following' : 'Follow Creator'}
                    </button>
                    <Link 
                      to={`/profile/${weeklyFeaturedWriter.uid}`}
                      className="btn" 
                      style={{
                        border: '1px solid var(--border-color)',
                        color: 'var(--text-primary)',
                        borderRadius: '9999px',
                        padding: '0.65rem 1.5rem',
                        fontSize: '0.85rem',
                        fontWeight: 700,
                        textDecoration: 'none',
                        display: 'inline-flex',
                        alignItems: 'center'
                      }}
                    >
                      Explore profile
                    </Link>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* ═══════════════════════════════════════════════════════ */}
          {/* SECTION 7: EXPLORE EXPERTS BY CATEGORY                 */}
          {/* ═══════════════════════════════════════════════════════ */}
          <section style={{ marginBottom: '5rem' }}>
            <h2 style={{ fontFamily: 'var(--font-sans)', fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1.5rem' }}>
              Explore Experts by Category
            </h2>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
              gap: '1.5rem'
            }}>
              {categoryExpertsList.map(cat => (
                <div 
                  key={cat.categoryName} 
                  onClick={() => {
                    setSelectedCategory(cat.categoryName);
                    document.getElementById('filters-section')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="all-creator-card" 
                  style={{
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '16px',
                    padding: '1.5rem',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1rem',
                    boxShadow: 'var(--shadow-sm)',
                    transition: 'transform 0.25s'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '10px',
                      background: 'var(--primary-light)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--primary)'
                    }}>
                      {cat.icon}
                    </div>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      {cat.writersCount} writers
                    </span>
                  </div>

                  <div>
                    <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                      {cat.categoryName}
                    </h4>
                    <p style={{ margin: '0.2rem 0 0', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {cat.blogsCount} blogs published
                    </p>
                  </div>

                  {cat.topWriter && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem', marginTop: 'auto' }}>
                      <img 
                        src={cat.topWriter.photoURL} 
                        alt={cat.topWriter.name} 
                        style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover' }}
                      />
                      <div style={{ minWidth: 0 }}>
                        <span style={{ display: 'block', fontSize: '0.62rem', color: 'var(--text-muted)' }}>Top Writer</span>
                        <span style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-primary)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                          {cat.topWriter.name}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* ═══════════════════════════════════════════════════════ */}
          {/* SECTION 8: NEW FROM WRITERS YOU FOLLOW                 */}
          {/* ═══════════════════════════════════════════════════════ */}
          <section style={{ marginBottom: '5rem' }}>
            <h2 style={{ fontFamily: 'var(--font-sans)', fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1.5rem' }}>
              New From Writers You Follow
            </h2>
            {followedWritersBlogs.length > 0 ? (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                gap: '1.5rem'
              }}>
                {followedWritersBlogs.map(blog => {
                  const author = writers.find(w => w.uid === blog.authorId);
                  return (
                    <div key={blog.blogId} className="featured-creator-card" style={{
                      background: 'var(--bg-secondary)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '16px',
                      overflow: 'hidden',
                      display: 'flex',
                      flexDirection: 'column',
                      boxShadow: 'var(--shadow-sm)'
                    }}>
                      <img 
                        src={blog.coverImageUrl} 
                        alt={blog.title} 
                        style={{ width: '100%', height: '160px', objectFit: 'cover' }}
                      />
                      <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', flexGrow: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <img 
                            src={author?.photoURL} 
                            alt={author?.name} 
                            style={{ width: '24px', height: '24px', borderRadius: '50%', objectFit: 'cover' }}
                          />
                          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-primary)' }}>{author?.name}</span>
                          <span style={{ 
                            fontSize: '0.62rem', 
                            color: 'var(--success)', 
                            backgroundColor: 'rgba(34, 197, 94, 0.08)', 
                            padding: '0.05rem 0.3rem', 
                            borderRadius: '4px',
                            marginLeft: 'auto'
                          }}>Followed</span>
                        </div>
                        <h4 style={{ fontSize: '0.95rem', fontWeight: 800, margin: 0, lineHeight: 1.4 }}>
                          <Link to={`/blog/${blog.slug}`} className="title-hover" style={{ textDecoration: 'none', color: 'inherit' }}>{blog.title}</Link>
                        </h4>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 'auto', paddingTop: '0.5rem', borderTop: '1px solid var(--border-color)' }}>
                          <span>{blog.category} · {blog.readTime} min read</span>
                          <span>{blog.likesCount} likes</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ 
                textAlign: 'center', 
                padding: '3rem 1.5rem', 
                background: 'var(--bg-secondary)', 
                borderRadius: '16px', 
                border: '1px solid var(--border-color)', 
                boxShadow: 'var(--shadow-sm)',
                maxWidth: '600px',
                margin: '0 auto'
              }}>
                <Users size={32} style={{ opacity: 0.5, marginBottom: '0.75rem', color: 'var(--text-muted)' }} />
                <h4 style={{ margin: 0, fontSize: '1rem', color: 'var(--text-primary)' }}>No recent stories from followed creators</h4>
                <p style={{ margin: '0.25rem 0 1.25rem', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Follow writers to see their latest stories compiled here.</p>
                <button
                  onClick={() => {
                    document.getElementById('filters-section')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="btn"
                  style={{
                    backgroundColor: 'var(--primary)',
                    color: '#ffffff',
                    padding: '0.5rem 1.25rem',
                    borderRadius: '9999px',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    border: 'none'
                  }}
                >
                  Explore Writers
                </button>
              </div>
            )}
          </section>

          {/* ═══════════════════════════════════════════════════════ */}
          {/* SECTION 9: WRITER COLLECTIONS                          */}
          {/* ═══════════════════════════════════════════════════════ */}
          <section style={{ marginBottom: '5rem' }}>
            <h2 style={{ fontFamily: 'var(--font-sans)', fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1.5rem' }}>
              Writer Collections
            </h2>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: '1.5rem'
            }}>
              {writerCollections.map(col => {
                const colWriters = writers.filter(w => w.expertise?.toLowerCase() === col.expertise.toLowerCase()).slice(0, 4);
                return (
                  <div key={col.title} className="all-creator-card" style={{
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '16px',
                    padding: '1.5rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1.25rem',
                    boxShadow: 'var(--shadow-sm)'
                  }}>
                    <div>
                      <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                        {col.title}
                      </h4>
                      <p style={{ margin: '0.35rem 0 0', fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                        {col.description}
                      </p>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: 'auto' }}>
                      {/* Avatar stack */}
                      <div style={{ display: 'flex', alignItems: 'center' }}>
                        {colWriters.map((wr, idx) => (
                          <img 
                            key={wr.uid}
                            src={wr.photoURL} 
                            alt={wr.name} 
                            style={{ 
                              width: '32px', 
                              height: '32px', 
                              borderRadius: '50%', 
                              objectFit: 'cover', 
                              border: '2px solid var(--bg-secondary)',
                              marginLeft: idx === 0 ? 0 : '-10px',
                              zIndex: 4 - idx
                            }}
                          />
                        ))}
                      </div>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                        {writers.filter(w => w.expertise?.toLowerCase() === col.expertise.toLowerCase()).length} experts
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedCategory(col.expertise);
                        document.getElementById('filters-section')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="btn"
                      style={{
                        background: 'none',
                        border: '1px solid var(--border-color)',
                        color: 'var(--text-primary)',
                        borderRadius: '9999px',
                        padding: '0.45rem 1rem',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        width: '100%'
                      }}
                    >
                      Explore collection
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ═══════════════════════════════════════════════════════ */}
          {/* SECTION 10: WRITERS DISCOVERY CONTROLS                 */}
          {/* ═══════════════════════════════════════════════════════ */}
          <div id="filters-section" style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1.25rem',
            marginBottom: '3rem',
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-color)',
            padding: '1.25rem 2rem',
            borderRadius: '24px',
            boxShadow: 'var(--shadow-sm)'
          }} className="filters-container-box">
            {/* Search */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: 'var(--bg-tertiary)',
              border: '1px solid var(--border-color)',
              borderRadius: '9999px',
              padding: '0.55rem 1.25rem',
              width: '320px',
              maxWidth: '100%'
            }}>
              <Search size={16} style={{ color: 'var(--text-secondary)', marginRight: '0.6rem' }} />
              <input
                type="text"
                placeholder="Search writers by name, expertise, or tag..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  fontSize: '0.85rem',
                  border: 'none',
                  background: 'none',
                  outline: 'none',
                  color: 'var(--text-primary)'
                }}
              />
            </div>

            {/* Category selection */}
            <div style={{
              display: 'flex',
              gap: '0.5rem',
              overflowX: 'auto',
              maxWidth: '100%',
              padding: '0.2rem 0'
            }} className="scrollbar-hidden category-scroll-box">
              {categoriesList.map(cat => {
                const isActive = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    style={{
                      padding: '0.45rem 1rem',
                      borderRadius: '9999px',
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      background: isActive ? 'linear-gradient(135deg, var(--primary), var(--accent-cyan))' : 'var(--bg-tertiary)',
                      color: isActive ? '#ffffff' : 'var(--text-secondary)',
                      border: isActive ? '1px solid transparent' : '1px solid var(--border-color)',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* Sort */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              backgroundColor: 'var(--bg-tertiary)',
              border: '1px solid var(--border-color)',
              borderRadius: '9999px',
              padding: '0.55rem 1.25rem',
              cursor: 'pointer'
            }}>
              <ListFilter size={14} style={{ color: 'var(--text-secondary)' }} />
              <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Sort By: </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                style={{
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                  border: 'none',
                  background: 'none',
                  outline: 'none',
                  cursor: 'pointer',
                  appearance: 'none',
                  paddingRight: '0.25rem'
                }}
              >
                <option value="followers">Most Followed</option>
                <option value="articles">Most Articles</option>
                <option value="likes">Most Liked</option>
                <option value="trending">Trending</option>
                <option value="new">New Writers</option>
                <option value="az">A-Z</option>
              </select>
              <ChevronDown size={14} style={{ color: 'var(--text-secondary)', pointerEvents: 'none' }} />
            </div>

            {/* Reset filters */}
            {(searchQuery || selectedCategory !== 'All' || sortBy !== 'followers') && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                  setSortBy('followers');
                }}
                className="btn"
                style={{
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  color: 'var(--primary)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '0.25rem 0.5rem'
                }}
              >
                Clear Filters
              </button>
            )}
          </div>

          {/* ═══════════════════════════════════════════════════════ */}
          {/* SECTION 11: ALL WRITERS GRID                           */}
          {/* ═══════════════════════════════════════════════════════ */}
          <section style={{ marginBottom: '5rem' }}>
            <h2 style={{ fontFamily: 'var(--font-sans)', fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1.5rem' }}>
              All Writers
            </h2>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '1.75rem',
              marginBottom: '3rem'
            }}>
              {processedWriters.slice(0, visibleCount).map(writer => {
                const isFollowing = followedWriters[writer.uid];
                const catColor = getColorForCategory(writer.expertise);
                const { latest } = getWriterFeaturedPosts(writer.uid);
                return (
                  <div key={writer.uid} className="all-creator-card" style={{
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '20px',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100%',
                    boxShadow: 'var(--shadow-sm)',
                    transition: 'transform 0.3s, border-color 0.3s'
                  }}>
                    {/* Cover gradient */}
                    <div style={{
                      height: '70px',
                      background: getGradientForCategory(writer.expertise),
                      opacity: 0.7
                    }} />

                    {/* Avatar overlay */}
                    <div style={{
                      padding: '0 1.25rem',
                      marginTop: '-35px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-end',
                      marginBottom: '0.75rem'
                    }}>
                      <img 
                        src={writer.photoURL} 
                        alt={writer.name}
                        style={{
                          width: '64px',
                          height: '64px',
                          borderRadius: '50%',
                          objectFit: 'cover',
                          border: '3px solid var(--bg-secondary)',
                          backgroundColor: 'var(--bg-secondary)'
                        }}
                      />
                      <button
                        onClick={() => handleFollowToggle(writer.uid)}
                        className="btn"
                        style={{
                          borderRadius: '9999px',
                          padding: '0.38rem 0.9rem',
                          fontSize: '0.72rem',
                          background: isFollowing ? 'var(--primary-light)' : 'var(--primary)',
                          color: isFollowing ? 'var(--primary)' : '#ffffff',
                          border: isFollowing ? '1px solid var(--primary)' : 'none',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.2rem'
                        }}
                      >
                        {isFollowing ? <Check size={10} /> : <UserPlus size={10} />}
                        {isFollowing ? 'Following' : 'Follow'}
                      </button>
                    </div>

                    {/* Details content */}
                    <div style={{ padding: '0 1.25rem 1.25rem', display: 'flex', flexDirection: 'column', flexGrow: 1, gap: '0.5rem' }}>
                      <span style={{
                        alignSelf: 'flex-start',
                        fontSize: '0.62rem',
                        fontWeight: 700,
                        color: catColor.text,
                        backgroundColor: catColor.bg,
                        padding: '0.15rem 0.5rem',
                        borderRadius: '6px'
                      }}>{writer.expertise}</span>

                      <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
                        <Link to={`/profile/${writer.uid}`} className="title-hover" style={{ textDecoration: 'none', color: 'inherit' }}>{writer.name}</Link>
                      </h3>

                      <p style={{
                        fontSize: '0.78rem',
                        color: 'var(--text-secondary)',
                        lineHeight: 1.45,
                        margin: 0,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        flexGrow: 1
                      }}>
                        {writer.bio || 'Technical writer sharing insights and thoughts on BlogVerse.'}
                      </p>

                      {/* Mini blog preview */}
                      {latest && (
                        <div style={{ 
                          background: 'var(--bg-tertiary)', 
                          padding: '0.6rem 0.8rem', 
                          borderRadius: '8px', 
                          margin: '0.25rem 0',
                          border: '1px solid var(--border-color)' 
                        }}>
                          <span style={{ display: 'block', fontSize: '0.58rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Latest blog</span>
                          <Link to={`/blog/${latest.slug}`} className="title-hover" style={{ 
                            fontSize: '0.75rem', 
                            fontWeight: 700, 
                            color: 'var(--text-primary)', 
                            textDecoration: 'none',
                            display: '-webkit-box',
                            WebkitLineClamp: 1,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden'
                          }}>{latest.title}</Link>
                        </div>
                      )}

                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        borderTop: '1px solid var(--border-color)',
                        paddingTop: '0.65rem',
                        fontSize: '0.72rem',
                        color: 'var(--text-muted)',
                        marginTop: '0.5rem'
                      }}>
                        <span>{writer.stats.totalBlogs} Posts</span>
                        <span>{writer.stats.followersCount} Followers</span>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                        <Link to={`/profile/${writer.uid}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)', textDecoration: 'none' }} className="title-hover">
                          View profile <ArrowRight size={10} />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {processedWriters.length === 0 && (
              <div style={{ textAlign: 'center', padding: '4rem 1rem', background: 'var(--bg-secondary)', borderRadius: '16px', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)' }}>
                <Users size={32} style={{ opacity: 0.5, marginBottom: '0.75rem', color: 'var(--text-muted)' }} />
                <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--text-primary)' }}>No writers found</h3>
                <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Try broadening your search term or selecting another category.</p>
              </div>
            )}

            {processedWriters.length > visibleCount && (
              <div style={{ textAlign: 'center', marginTop: '2.5rem' }}>
                <button
                  onClick={() => setVisibleCount(prev => prev + 6)}
                  className="btn"
                  style={{
                    backgroundColor: 'var(--bg-tertiary)',
                    border: '1px solid var(--border-color)',
                    color: 'var(--text-primary)',
                    padding: '0.6rem 1.75rem',
                    borderRadius: '9999px',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Load More Writers
                </button>
              </div>
            )}
          </section>

          {/* ═══════════════════════════════════════════════════════ */}
          {/* SECTION 12: LATEST FROM WRITERS                        */}
          {/* ═══════════════════════════════════════════════════════ */}
          {latestBlogsFromWriters.length > 0 && (
            <section style={{ marginBottom: '5rem' }}>
              <h2 style={{ fontFamily: 'var(--font-sans)', fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1.5rem' }}>
                Latest From Writers
              </h2>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                gap: '1.75rem'
              }}>
                {latestBlogsFromWriters.map(blog => (
                  <div key={blog.blogId} className="featured-creator-card" style={{
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '20px',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    boxShadow: 'var(--shadow-sm)'
                  }}>
                    <img 
                      src={blog.coverImageUrl} 
                      alt={blog.title} 
                      style={{ width: '100%', height: '180px', objectFit: 'cover' }}
                    />
                    <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', flexGrow: 1 }}>
                      <span style={{ 
                        alignSelf: 'flex-start', 
                        fontSize: '0.62rem', 
                        fontWeight: 800, 
                        color: 'var(--primary)', 
                        backgroundColor: 'var(--primary-light)', 
                        padding: '0.15rem 0.5rem', 
                        borderRadius: '6px' 
                      }}>
                        {blog.category}
                      </span>
                      <h4 style={{ fontSize: '1.05rem', fontWeight: 800, margin: 0, lineHeight: 1.45 }}>
                        <Link to={`/blog/${blog.slug}`} className="title-hover" style={{ textDecoration: 'none', color: 'inherit' }}>{blog.title}</Link>
                      </h4>
                      <p style={{ 
                        fontSize: '0.8rem', 
                        color: 'var(--text-secondary)', 
                        margin: 0, 
                        lineHeight: 1.45,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden'
                      }}>
                        {blog.shortDescription}
                      </p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: 'auto', pt: '0.75rem', borderTop: '1px solid var(--border-color)' }}>
                        <img 
                          src={blog.author?.photoURL} 
                          alt={blog.author?.name} 
                          style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover' }}
                        />
                        <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-primary)' }}>{blog.author?.name}</span>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginLeft: 'auto' }}>{blog.readTime} min read</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ═══════════════════════════════════════════════════════ */}
          {/* SECTION 13: BANNER CTA INVITE SECTION                  */}
          {/* ═══════════════════════════════════════════════════════ */}
          <section className="cta-banner" style={{
            background: 'linear-gradient(180deg, var(--primary-light) 0%, transparent 100%)',
            border: '1px solid var(--border-color)',
            borderRadius: '28px',
            padding: '4.5rem 2rem',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '1rem',
            boxShadow: 'var(--shadow-sm)'
          }}>
            <h2 style={{ fontSize: '2.4rem', fontWeight: 900, color: 'var(--text-primary)', margin: 0, fontFamily: 'var(--font-sans)', letterSpacing: '-1px' }}>
              Want to share your ideas with the world?
            </h2>
            <p style={{ fontSize: '1.05rem', color: 'var(--text-secondary)', maxWidth: '580px', lineHeight: 1.5, margin: '0 0 1rem' }}>
              Start writing on BlogVerse and build your identity as a creator. Complete your profile, explore blog ideas, and publish now.
            </p>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
              <Link 
                to="/write" 
                className="btn" 
                style={{
                  backgroundColor: 'var(--primary)',
                  color: '#ffffff',
                  borderRadius: '9999px',
                  padding: '0.8rem 2.25rem',
                  fontSize: '0.9rem',
                  fontWeight: 700,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  boxShadow: 'var(--shadow-md)'
                }}
              >
                Start Writing
              </Link>
              <Link 
                to={user ? `/profile/${user.uid}` : '/login'} 
                className="btn" 
                style={{
                  background: 'none',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-primary)',
                  borderRadius: '9999px',
                  padding: '0.8rem 2.25rem',
                  fontSize: '0.9rem',
                  fontWeight: 700,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center'
                }}
              >
                Complete Your Profile
              </Link>
            </div>
          </section>

        </div>
      )}

      {/* ═══════════════════════════════════════════════════════ */}
      {/* WRITER STORY MODAL DETAIL VIEW                         */}
      {/* ═══════════════════════════════════════════════════════ */}
      {activeStory && (
        <div style={{
          position: 'fixed',
          left: 0,
          top: 0,
          width: '100vw',
          height: '100vh',
          backgroundColor: 'rgba(0, 0, 0, 0.82)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '1rem'
        }} onClick={() => setActiveStory(null)}>
          <div 
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-color)',
              borderRadius: '24px',
              width: '100%',
              maxWidth: '540px',
              overflow: 'hidden',
              boxShadow: 'var(--shadow-xl)',
              position: 'relative',
              animation: 'fadeIn 0.3s ease-out forwards'
            }} 
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button 
              onClick={() => setActiveStory(null)} 
              style={{
                position: 'absolute',
                right: '1.25rem',
                top: '1.25rem',
                background: 'rgba(0,0,0,0.5)',
                border: 'none',
                color: '#ffffff',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                zIndex: 10
              }}
            >
              <X size={18} />
            </button>

            {/* Story cover image */}
            <div style={{ height: '260px', width: '100%', position: 'relative' }}>
              <img 
                src={activeStory.image} 
                alt={activeStory.title} 
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div style={{
                position: 'absolute',
                left: 0,
                bottom: 0,
                right: 0,
                height: '60%',
                background: 'linear-gradient(to top, var(--bg-secondary), transparent)',
                pointerEvents: 'none'
              }} />
            </div>

            {/* Content area */}
            <div style={{ padding: '1.75rem 2rem 2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* Writer info */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <img 
                  src={activeStory.writerAvatar} 
                  alt={activeStory.writerName} 
                  style={{ width: '42px', height: '42px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--primary)' }}
                />
                <div style={{ minWidth: 0 }}>
                  <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                    {activeStory.writerName}
                  </h4>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {activeStory.time} ago · {activeStory.type}
                  </span>
                </div>
                <button
                  onClick={() => handleFollowToggle(activeStory.writerId)}
                  className="btn"
                  style={{
                    borderRadius: '9999px',
                    padding: '0.45rem 1.25rem',
                    fontSize: '0.78rem',
                    background: followedWriters[activeStory.writerId] ? 'var(--primary-light)' : 'var(--primary)',
                    color: followedWriters[activeStory.writerId] ? 'var(--primary)' : '#ffffff',
                    border: followedWriters[activeStory.writerId] ? '1px solid var(--primary)' : 'none',
                    fontWeight: 700,
                    cursor: 'pointer',
                    marginLeft: 'auto'
                  }}
                >
                  {followedWriters[activeStory.writerId] ? 'Following' : 'Follow'}
                </button>
              </div>

              {/* Message text */}
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 900, color: 'var(--text-primary)', margin: '0 0 0.5rem' }}>
                  {activeStory.title}
                </h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.55, margin: 0 }}>
                  {activeStory.message}
                </p>
              </div>

              {/* Related blog preview */}
              {(() => {
                if (!activeStory.relatedBlogSlug) return null;
                const relatedBlog = blogs.find(b => b.slug === activeStory.relatedBlogSlug);
                if (!relatedBlog) return null;
                return (
                  <div style={{ 
                    background: 'var(--bg-tertiary)', 
                    border: '1px solid var(--border-color)', 
                    borderRadius: '12px', 
                    padding: '1rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.5rem'
                  }}>
                    <span style={{ fontSize: '0.58rem', fontWeight: 800, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Linked Article</span>
                    <h5 style={{ margin: 0, fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.4 }}>
                      {relatedBlog.title}
                    </h5>
                    <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-secondary)', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {relatedBlog.shortDescription}
                    </p>
                    <Link 
                      to={`/blog/${relatedBlog.slug}`} 
                      onClick={() => setActiveStory(null)}
                      style={{ 
                        display: 'inline-flex', 
                        alignItems: 'center', 
                        gap: '0.2rem', 
                        fontSize: '0.78rem', 
                        fontWeight: 700, 
                        color: 'var(--primary)', 
                        textDecoration: 'none',
                        marginTop: '0.25rem'
                      }}
                      className="title-hover"
                    >
                      Read Article <ArrowRight size={10} />
                    </Link>
                  </div>
                );
              })()}

              {/* Bottom control */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button 
                  onClick={() => setActiveStory(null)} 
                  className="btn"
                  style={{
                    background: 'none',
                    border: '1px solid var(--border-color)',
                    color: 'var(--text-primary)',
                    borderRadius: '9999px',
                    padding: '0.55rem 1.5rem',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Close Story
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Internal CSS definitions for floating keyframes & hover states */}
      <style>{`
        @keyframes floatLeft {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-15px) rotate(5deg); }
        }
        @keyframes floatRight {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-12px) rotate(-4deg); }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .scrollbar-hidden::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hidden {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .title-hover:hover {
          color: var(--primary) !important;
          text-decoration: underline;
        }
        .arrow-btn:hover {
          background-color: var(--bg-tertiary);
          border-color: var(--primary) !important;
        }
        .story-ring-hover:hover {
          transform: translateY(-4px);
        }
        .story-ring-hover:hover .story-ring {
          box-shadow: 0 0 15px rgba(37, 99, 235, 0.4);
        }
        .podium-card:hover {
          transform: translateY(-5px) !important;
          box-shadow: var(--shadow-lg) !important;
        }
        .card-gold:hover {
          transform: translateY(-25px) !important;
          box-shadow: 0 15px 40px rgba(251, 191, 36, 0.35) !important;
        }
        .featured-creator-card:hover {
          transform: translateY(-6px);
          border-color: var(--primary) !important;
          box-shadow: var(--shadow-lg);
        }
        .all-creator-card:hover {
          transform: translateY(-5px);
          border-color: var(--primary) !important;
          box-shadow: var(--shadow-md);
        }
        select option {
          background-color: var(--bg-secondary);
          color: var(--text-primary);
        }
        @media (min-width: 769px) {
          .floating-profile {
            display: block !important;
          }
        }
        @media (max-width: 768px) {
          .podium-container {
            flex-direction: column !important;
            align-items: center !important;
          }
          .podium-card {
            transform: none !important;
            width: 100% !important;
            max-width: 320px !important;
          }
          .card-gold {
            transform: none !important;
            order: -1 !important;
          }
          .stats-pill-row {
            flex-direction: column !important;
            border-radius: 24px !important;
            padding: 1.5rem !important;
            gap: 1rem !important;
          }
          .stats-pill-row div[style*="borderLeft"] {
            display: none !important;
          }
          .featured-row-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
