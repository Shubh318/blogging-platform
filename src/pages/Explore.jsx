import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { blogService } from '../firebase/blogService';
import { useAuth } from '../hooks/useAuth';
import BackToTop from '../components/BackToTop';
import {
  Compass, Eye, Heart, MessageSquare, Bookmark, ChevronLeft, ChevronRight,
  TrendingUp, Sparkles, ArrowRight
} from 'lucide-react';

export default function Explore() {
  const navigate = useNavigate();
  const { user } = useAuth();

  // ─── State ───
  const [blogs, setBlogs] = useState([]);
  const [writers, setWriters] = useState([]);
  const [followedWriters, setFollowedWriters] = useState({});
  const [readingHistory, setReadingHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeMoodTab, setActiveMoodTab] = useState('quick'); // 'quick' or 'deep'

  // Carousel refs for scrolling
  const featuredRef = useRef(null);
  const becauseReadRef = useRef(null);
  const recommendedRef = useRef(null);

  // ─── Data Loading ───
  useEffect(() => {
    async function loadExploreData() {
      try {
        const [allBlogs, allWriters] = await Promise.all([
          blogService.getBlogs(),
          blogService.getUsers()
        ]);
        setBlogs(allBlogs);
        const creatorWriters = allWriters.filter(w => w.role !== 'admin');
        setWriters(creatorWriters);

        if (user) {
          const followMap = {};
          for (const w of creatorWriters) {
            followMap[w.uid] = blogService.isFollowingWriter(w.uid, user.uid);
          }
          setFollowedWriters(followMap);
          
          const historyData = await blogService.getReadingHistory(user.uid);
          setReadingHistory(historyData);
        }
      } catch (err) {
        console.error("Explore page load error:", err);
      } finally {
        setLoading(false);
      }
    }
    loadExploreData();
  }, [user]);

  // ─── Follow Toggle ───
  const handleFollowToggle = async (writerId) => {
    if (!user) {
      alert('Sign in to follow creators.');
      return;
    }
    try {
      const isFollowing = await blogService.toggleFollowWriter(writerId, user.uid);
      setFollowedWriters(prev => ({ ...prev, [writerId]: isFollowing }));
    } catch (err) {
      console.error("Error toggling follow:", err);
    }
  };

  // ─── Carousel Scroll Handler ───
  const scrollCarousel = (ref, direction) => {
    if (ref.current) {
      const scrollAmount = 370;
      ref.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  // ─── Formatting Category Styles ───
  const getCategoryStyles = (categoryName) => {
    const name = (categoryName || '').toLowerCase().trim();
    switch (name) {
      case 'technology':
      case 'tech':
        return { bg: 'rgba(56, 189, 248, 0.12)', color: '#38bdf8' };
      case 'lifestyle':
        return { bg: 'rgba(16, 185, 129, 0.12)', color: '#10b981' };
      case 'travel':
        return { bg: 'rgba(249, 115, 22, 0.12)', color: '#f97316' };
      case 'health':
        return { bg: 'rgba(34, 211, 238, 0.12)', color: '#22d3ee' };
      case 'business':
        return { bg: 'rgba(99, 102, 241, 0.12)', color: '#6366f1' };
      case 'motivation':
        return { bg: 'rgba(234, 179, 8, 0.12)', color: '#eab308' };
      case 'education':
        return { bg: 'rgba(14, 165, 233, 0.12)', color: '#0ea5e9' };
      case 'career':
        return { bg: 'rgba(245, 158, 11, 0.12)', color: '#f59e0b' };
      case 'news':
        return { bg: 'rgba(236, 72, 153, 0.12)', color: '#ec4899' };
      case 'coding':
        return { bg: 'rgba(139, 92, 246, 0.12)', color: '#8b5cf6' };
      case 'ai':
        return { bg: 'rgba(6, 182, 212, 0.12)', color: '#06b6d4' };
      default:
        return { bg: 'rgba(255, 255, 255, 0.08)', color: '#ffffff' };
    }
  };

  // ─── Slot Mapping Helpers ───
  const usedIds = new Set();
  const getBlogForCategory = (categoryName) => {
    const match = blogs.find(b => b.category.toLowerCase() === categoryName.toLowerCase() && !usedIds.has(b.blogId));
    if (match) {
      usedIds.add(match.blogId);
      return match;
    }
    const anyMatch = blogs.find(b => b.category.toLowerCase() === categoryName.toLowerCase());
    if (anyMatch) return anyMatch;
    // Fallback to any unused blog
    const unused = blogs.find(b => !usedIds.has(b.blogId));
    if (unused) {
      usedIds.add(unused.blogId);
      return unused;
    }
    return blogs[0];
  };

  // Mock slot data mapping (linking to real db items)
  const slotBlogs = {};
  if (blogs.length > 0) {
    slotBlogs.featured1 = getBlogForCategory('AI') || blogs[0];
    slotBlogs.featured2 = getBlogForCategory('Lifestyle') || blogs[1 % blogs.length];
    
    // Continue Reading Slots
    slotBlogs.continue1 = readingHistory[0] || getBlogForCategory('Coding') || blogs[0];
    slotBlogs.continue2 = readingHistory[1] || getBlogForCategory('Business') || blogs[1 % blogs.length];

    // Because You Read Slots
    const readCat = readingHistory.length > 0 ? readingHistory[0].category : 'AI';
    slotBlogs.becauseRead1 = blogs.filter(b => b.category.toLowerCase() === readCat.toLowerCase())[0] || getBlogForCategory('AI') || blogs[0];
    slotBlogs.becauseRead2 = blogs.filter(b => b.category.toLowerCase() === readCat.toLowerCase())[1] || getBlogForCategory('Technology') || blogs[1 % blogs.length];
    slotBlogs.becauseRead3 = blogs.filter(b => b.category.toLowerCase() === readCat.toLowerCase())[2] || getBlogForCategory('Coding') || blogs[2 % blogs.length];
    slotBlogs.becauseRead4 = blogs.filter(b => b.category.toLowerCase() === readCat.toLowerCase())[3] || getBlogForCategory('Education') || blogs[3 % blogs.length];

    // Spotlight Slots
    slotBlogs.spotlightLarge = getBlogForCategory('AI') || blogs[0];
    slotBlogs.spotlightSmall1 = getBlogForCategory('Technology') || blogs[1 % blogs.length];
    slotBlogs.spotlightSmall2 = getBlogForCategory('Coding') || blogs[2 % blogs.length];
    slotBlogs.spotlightSmall3 = getBlogForCategory('Business') || blogs[3 % blogs.length];

    // Magazine Grid Slots
    slotBlogs.tall = getBlogForCategory('Travel') || blogs[2 % blogs.length];
    slotBlogs.compactTop = getBlogForCategory('Health') || blogs[3 % blogs.length];
    slotBlogs.compactBottom = getBlogForCategory('Business') || blogs[4 % blogs.length];
    slotBlogs.wide = getBlogForCategory('Motivation') || blogs[5 % blogs.length];

    // Mood Picks Slots (Quick: Motivation, Career, Health; Deep: Coding, AI, Tech)
    slotBlogs.quick1 = blogs.find(b => ['motivation', 'career', 'health'].includes(b.category.toLowerCase())) || getBlogForCategory('Motivation');
    slotBlogs.quick2 = blogs.find(b => ['career', 'health', 'lifestyle'].includes(b.category.toLowerCase()) && b.blogId !== slotBlogs.quick1?.blogId) || getBlogForCategory('Career');
    slotBlogs.quick3 = blogs.find(b => ['health', 'lifestyle', 'news'].includes(b.category.toLowerCase()) && b.blogId !== slotBlogs.quick1?.blogId && b.blogId !== slotBlogs.quick2?.blogId) || getBlogForCategory('Health');

    slotBlogs.deep1 = blogs.find(b => ['coding', 'ai', 'technology'].includes(b.category.toLowerCase())) || getBlogForCategory('Coding');
    slotBlogs.deep2 = blogs.find(b => ['ai', 'technology', 'business'].includes(b.category.toLowerCase()) && b.blogId !== slotBlogs.deep1?.blogId) || getBlogForCategory('AI');
    slotBlogs.deep3 = blogs.find(b => ['technology', 'business', 'coding'].includes(b.category.toLowerCase()) && b.blogId !== slotBlogs.deep1?.blogId && b.blogId !== slotBlogs.deep2?.blogId) || getBlogForCategory('Technology');

    // Editor's Picks
    slotBlogs.editorsPick1 = getBlogForCategory('Education') || blogs[10 % blogs.length];
    slotBlogs.editorsPick2 = getBlogForCategory('Career') || blogs[11 % blogs.length];
    slotBlogs.editorsPick3 = getBlogForCategory('News') || blogs[12 % blogs.length];
    
    // Recommended
    slotBlogs.recommended1 = getBlogForCategory('Coding') || blogs[13 % blogs.length];
    slotBlogs.recommended2 = getBlogForCategory('Health') || blogs[14 % blogs.length];
    slotBlogs.recommended3 = getBlogForCategory('Business') || blogs[15 % blogs.length];

    // Popular Tag Previews
    slotBlogs.tagReactList = blogs.filter(b => b.tags.some(t => t.toLowerCase() === 'programming' || t.toLowerCase() === 'coding')).slice(0, 3);
    slotBlogs.tagAIList = blogs.filter(b => b.tags.some(t => t.toLowerCase() === 'ai' || t.toLowerCase() === 'tech')).slice(0, 3);
    slotBlogs.tagDesignList = blogs.filter(b => b.tags.some(t => t.toLowerCase() === 'startup' || t.toLowerCase() === 'habits' || t.toLowerCase() === 'productivity')).slice(0, 3);
  }

  // Sidebar Writers & Leaders
  const writerAlex = writers.find(w => w.uid === 'user-alex') || { uid: 'user-alex', name: 'Alex Rivera', bio: 'Tech & Ethics writer', photoURL: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80' };
  const writerSarah = writers.find(w => w.uid === 'user-sophia') || writers.find(w => w.uid === 'user-riya') || { uid: 'user-sophia', name: 'Sarah Chen', bio: 'Startup Strategy expert', photoURL: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80' };

  // Determine followed writers dynamic post
  const followedWritersIds = Object.keys(followedWriters).filter(id => followedWriters[id]);
  const followedWritersBlogs = blogs.filter(b => followedWritersIds.includes(b.authorId));

  if (loading) {
    return (
      <div className="explore-page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80vh' }}>
        <div style={{ textAlign: 'center' }}>
          <Compass size={48} style={{ color: '#22d3ee', marginBottom: '1rem', animation: 'spin 2s linear infinite' }} />
          <p style={{ color: '#8c93a6', fontSize: '1.1rem' }}>Loading discoveries...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="explore-page">
      <div className="container" style={{ position: 'relative', zIndex: 2 }}>

        {/* ═══════════════════════════════════════════════════════════ */}
        {/* SECTION 1: FEATURED HIGHLIGHTS                             */}
        {/* ═══════════════════════════════════════════════════════════ */}
        <section style={{ marginBottom: '4rem' }}>
          <div className="section-header-flex">
            <div>
              <h2 className="section-title">Featured Highlights</h2>
              <p className="section-subtitle">The pulse of modern intellect. Explore our editors' most compelling picks of the week.</p>
            </div>
            <div className="carousel-controls">
              <button className="carousel-btn" onClick={() => scrollCarousel(featuredRef, 'left')}><ChevronLeft size={16} /></button>
              <button className="carousel-btn" onClick={() => scrollCarousel(featuredRef, 'right')}><ChevronRight size={16} /></button>
            </div>
          </div>

          <div className="explore-carousel-track" ref={featuredRef}>
            {/* Card 1 */}
            {slotBlogs.featured1 && (
              <div className="explore-featured-card" style={{ minWidth: '48%', flexShrink: 0 }}>
                <div className="efc-image-wrapper">
                  <img src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80" alt="" className="efc-image" />
                  <span style={{
                    position: 'absolute',
                    top: '1rem',
                    left: '1rem',
                    color: getCategoryStyles('AI').color,
                    backgroundColor: getCategoryStyles('AI').bg,
                    borderRadius: '6px',
                    padding: '0.25rem 0.6rem',
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}>
                    TECHNOLOGY
                  </span>
                </div>
                <div className="efc-content">
                  <Link to={`/blog/${slotBlogs.featured1.slug}`}>
                    <h3 className="efc-title">The Neural Symphony: Decoding Next-Gen AI</h3>
                  </Link>
                  <p className="efc-description">
                    How transformer models are reshaping our understanding of creativity and cognitive computing, ushering in a new era of human-machine collaboration.
                  </p>
                  <div className="efc-footer">
                    <div className="efc-author">
                      <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80" alt="" className="efc-author-avatar" />
                      <span>Elena Vance</span>
                      <span style={{ opacity: 0.5 }}>·</span>
                      <span>Oct 12, 2023</span>
                    </div>
                    <div className="efc-stats">
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}><Eye size={12} /> 4.2K views</span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}><Heart size={12} /> 842</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Card 2 */}
            {slotBlogs.featured2 && (
              <div className="explore-featured-card" style={{ minWidth: '48%', flexShrink: 0 }}>
                <div className="efc-image-wrapper">
                  <img src="https://images.unsplash.com/photo-1518156677180-95a2893f3e9f?w=800&auto=format&fit=crop&q=80" alt="" className="efc-image" />
                  <span style={{
                    position: 'absolute',
                    top: '1rem',
                    left: '1rem',
                    color: getCategoryStyles('Lifestyle').color,
                    backgroundColor: getCategoryStyles('Lifestyle').bg,
                    borderRadius: '6px',
                    padding: '0.25rem 0.6rem',
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}>
                    LIFESTYLE
                  </span>
                </div>
                <div className="efc-content">
                  <Link to={`/blog/${slotBlogs.featured2.slug}`}>
                    <h3 className="efc-title">Biophilic Design: Living in Sync with Nature</h3>
                  </Link>
                  <p className="efc-description">
                    Reclaiming mental clarity through the integration of organic elements in high-density urban environments, blending nature and modern architecture.
                  </p>
                  <div className="efc-footer">
                    <div className="efc-author">
                      <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80" alt="" className="efc-author-avatar" />
                      <span>Julian Morn</span>
                      <span style={{ opacity: 0.5 }}>·</span>
                      <span>Oct 14, 2023</span>
                    </div>
                    <div className="efc-stats">
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}><Eye size={12} /> 2.8K views</span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}><Heart size={12} /> 315</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════ */}
        {/* SECTION 2: CONTINUE READING                                */}
        {/* ═══════════════════════════════════════════════════════════ */}
        <section style={{ marginBottom: '4rem' }}>
          <div className="section-header-flex">
            <div>
              <h2 className="section-title">Continue Reading</h2>
              <p className="section-subtitle">Pick up where you left off and continue exploring your saved thoughts.</p>
            </div>
          </div>
          <div className="continue-reading-grid">
            {/* Card 1 */}
            {slotBlogs.continue1 && (
              <div className="continue-card">
                <img src={slotBlogs.continue1.coverImageUrl || "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=150&auto=format&fit=crop&q=80"} alt="" className="continue-card-img" />
                <div className="continue-card-info">
                  <h4 className="continue-card-title">{slotBlogs.continue1.title}</h4>
                  <div className="continue-card-meta">
                    {slotBlogs.continue1.category} · by {slotBlogs.continue1.author?.name || 'Arjun Mehta'}
                  </div>
                  <div className="progress-container">
                    <div className="progress-bar-fill" style={{ width: '62%' }}></div>
                  </div>
                  <div className="continue-card-footer">
                    <span className="progress-text">62% completed</span>
                    <button className="continue-btn" onClick={() => navigate(`/blog/${slotBlogs.continue1.slug}`)}>Continue</button>
                  </div>
                </div>
              </div>
            )}

            {/* Card 2 */}
            {slotBlogs.continue2 && (
              <div className="continue-card">
                <img src={slotBlogs.continue2.coverImageUrl || "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=150&auto=format&fit=crop&q=80"} alt="" className="continue-card-img" />
                <div className="continue-card-info">
                  <h4 className="continue-card-title">Democratizing Carbon Capture: The Next 10 Years</h4>
                  <div className="continue-card-meta">
                    Business · by Julian Morn
                  </div>
                  <div className="progress-container">
                    <div className="progress-bar-fill" style={{ width: '40%' }}></div>
                  </div>
                  <div className="continue-card-footer">
                    <span className="progress-text">40% completed</span>
                    <button className="continue-btn" onClick={() => navigate(`/blog/${slotBlogs.continue2.slug}`)}>Continue</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════ */}
        {/* SECTION 3: BECAUSE YOU READ...                             */}
        {/* ═══════════════════════════════════════════════════════════ */}
        <section style={{ marginBottom: '4rem' }}>
          <div className="section-header-flex">
            <div>
              <h2 className="section-title">Because You Read AI Articles</h2>
              <p className="section-subtitle">Personalized recommendations based on topics you explored recently.</p>
            </div>
            <div className="carousel-controls">
              <button className="carousel-btn" onClick={() => scrollCarousel(becauseReadRef, 'left')}><ChevronLeft size={16} /></button>
              <button className="carousel-btn" onClick={() => scrollCarousel(becauseReadRef, 'right')}><ChevronRight size={16} /></button>
            </div>
          </div>

          <div className="explore-carousel-track" ref={becauseReadRef}>
            {[slotBlogs.becauseRead1, slotBlogs.becauseRead2, slotBlogs.becauseRead3, slotBlogs.becauseRead4].filter(Boolean).map((blog, idx) => (
              <div key={idx} className="explore-editors-picks-card" style={{ minWidth: '280px', flexShrink: 0 }}>
                <div className="eep-image-wrapper">
                  <img src={blog.coverImageUrl} alt="" className="eep-image" />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                  <div style={{ marginBottom: '0.25rem' }}>
                    <span style={{
                      color: getCategoryStyles(blog.category).color,
                      backgroundColor: getCategoryStyles(blog.category).bg,
                      borderRadius: '6px',
                      padding: '0.15rem 0.4rem',
                      fontSize: '0.62rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>
                      {blog.category}
                    </span>
                  </div>
                  <Link to={`/blog/${blog.slug}`}>
                    <h4 className="eep-title">{blog.title}</h4>
                  </Link>
                  <p style={{ fontSize: '0.75rem', color: '#8c93a6', margin: '0.25rem 0 1rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', lineHeight: 1.4 }}>
                    {blog.shortDescription}
                  </p>
                  <div className="eep-footer" style={{ borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: '0.5rem' }}>
                    <span>By {blog.author?.name}</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}><Eye size={10} /> {blog.viewsCount} views</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════ */}
        {/* SECTION 4: TOPIC SPOTLIGHT                                 */}
        {/* ═══════════════════════════════════════════════════════════ */}
        <section style={{ marginBottom: '4rem' }}>
          <div className="section-header-flex">
            <div>
              <h2 className="section-title">Topic Spotlight: AI & Future Work</h2>
              <p className="section-subtitle">Deep dive into this week's featured theme shaping technology and culture.</p>
            </div>
          </div>

          <div className="spotlight-container">
            <div className="spotlight-grid">
              {/* Large Featured Spotlight Card */}
              {slotBlogs.spotlightLarge && (
                <div className="spotlight-large-card">
                  <img src="https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80" alt="" className="spotlight-large-img" />
                  <div className="spotlight-large-content">
                    <span style={{
                      color: getCategoryStyles('AI').color,
                      backgroundColor: getCategoryStyles('AI').bg,
                      borderRadius: '6px',
                      padding: '0.2rem 0.5rem',
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      alignSelf: 'flex-start',
                      marginBottom: '0.75rem'
                    }}>
                      AI FOCUS
                    </span>
                    <Link to={`/blog/${slotBlogs.spotlightLarge.slug}`}>
                      <h3 className="efc-title" style={{ fontSize: '1.4rem', lineHeight: 1.3, marginBottom: '0.75rem' }}>
                        AI Will Reshape the Future of Work
                      </h3>
                    </Link>
                    <p className="efc-description">
                      An extensive exploration of cognitive automation, workplace disruption, and strategies for professionals to upskill in the era of large language models.
                    </p>
                    <div className="spotlight-writer-box">
                      <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80" alt="" style={{ width: '32px', height: '32px', borderRadius: '50%' }} />
                      <div>
                        <span style={{ fontSize: '0.8rem', fontWeight: 700, display: 'block' }}>Elena Vance</span>
                        <span style={{ fontSize: '0.65rem', color: '#8c93a6' }}>AI & Automation Researcher</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Spotlight List Side */}
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div className="spotlight-list">
                  {/* Related Item 1 */}
                  {slotBlogs.spotlightSmall1 && (
                    <div className="spotlight-list-item">
                      <img src={slotBlogs.spotlightSmall1.coverImageUrl} alt="" className="spotlight-list-img" />
                      <div>
                        <Link to={`/blog/${slotBlogs.spotlightSmall1.slug}`}>
                          <h4 className="spotlight-list-title">{slotBlogs.spotlightSmall1.title}</h4>
                        </Link>
                        <span style={{ fontSize: '0.7rem', color: getCategoryStyles(slotBlogs.spotlightSmall1.category).color }}>
                          {slotBlogs.spotlightSmall1.category} · {slotBlogs.spotlightSmall1.viewsCount} views
                        </span>
                      </div>
                    </div>
                  )}
                  {/* Related Item 2 */}
                  {slotBlogs.spotlightSmall2 && (
                    <div className="spotlight-list-item">
                      <img src={slotBlogs.spotlightSmall2.coverImageUrl} alt="" className="spotlight-list-img" />
                      <div>
                        <Link to={`/blog/${slotBlogs.spotlightSmall2.slug}`}>
                          <h4 className="spotlight-list-title">{slotBlogs.spotlightSmall2.title}</h4>
                        </Link>
                        <span style={{ fontSize: '0.7rem', color: getCategoryStyles(slotBlogs.spotlightSmall2.category).color }}>
                          {slotBlogs.spotlightSmall2.category} · {slotBlogs.spotlightSmall2.viewsCount} views
                        </span>
                      </div>
                    </div>
                  )}
                  {/* Related Item 3 */}
                  {slotBlogs.spotlightSmall3 && (
                    <div className="spotlight-list-item">
                      <img src={slotBlogs.spotlightSmall3.coverImageUrl} alt="" className="spotlight-list-img" />
                      <div>
                        <Link to={`/blog/${slotBlogs.spotlightSmall3.slug}`}>
                          <h4 className="spotlight-list-title">{slotBlogs.spotlightSmall3.title}</h4>
                        </Link>
                        <span style={{ fontSize: '0.7rem', color: getCategoryStyles(slotBlogs.spotlightSmall3.category).color }}>
                          {slotBlogs.spotlightSmall3.category} · {slotBlogs.spotlightSmall3.viewsCount} views
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <div className="spotlight-tags">
                    <span className="trending-tag-outline" onClick={() => navigate('/blogs?search=AI')}>#AI</span>
                    <span className="trending-tag-outline" onClick={() => navigate('/blogs?search=Automation')}>#Automation</span>
                    <span className="trending-tag-outline" onClick={() => navigate('/blogs?search=FutureWork')}>#FutureWork</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════ */}
        {/* SECTION 5: MAGAZINE GRID + SIDEBAR                         */}
        {/* ═══════════════════════════════════════════════════════════ */}
        <div style={{ display: 'grid', gridTemplateColumns: '2.1fr 0.9fr', gap: '2rem', marginBottom: '4rem' }} className="explore-main-layout">
          
          {/* Left Column: Magazine grid */}
          <div>
            <div className="explore-magazine-block" style={{ marginBottom: '1.5rem' }}>
              {/* Tall vertical card (Neon Dreams) */}
              {slotBlogs.tall && (
                <div className="explore-magazine-tall">
                  <div className="em-tall-image-wrapper">
                    <img src="https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=800&auto=format&fit=crop&q=80" alt="" className="em-tall-image" />
                  </div>
                  <div className="em-tall-content">
                    <div style={{ marginBottom: '0.5rem' }}>
                      <span style={{
                        color: getCategoryStyles('Travel').color,
                        backgroundColor: getCategoryStyles('Travel').bg,
                        borderRadius: '6px',
                        padding: '0.2rem 0.5rem',
                        fontSize: '0.65rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px'
                      }}>
                        TRAVEL
                      </span>
                    </div>
                    <Link to={`/blog/${slotBlogs.tall.slug}`}>
                      <h3 className="efc-title" style={{ fontSize: '1.2rem', marginTop: '0.4rem' }}>
                        Neon Dreams: A Guide to Tokyo's Cyberpunk Districts
                      </h3>
                    </Link>
                    <p className="efc-description" style={{ marginBottom: '1.25rem' }}>
                      Discovering the hidden tech alleys, glowing alleyways, and futuristic architecture that define Tokyo's most immersive nightlife spaces.
                    </p>
                    
                    <div className="efc-footer" style={{ borderTop: 'none', paddingTop: 0 }}>
                      <div className="efc-author">
                        <img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80" alt="" className="efc-author-avatar" />
                        <span>Sora Sato</span>
                      </div>
                      <button style={{ background: 'none', border: 'none', color: '#8c93a6', cursor: 'pointer' }}><Bookmark size={14} /></button>
                    </div>
                  </div>
                </div>
              )}

              {/* Stacked Compact Cards column */}
              <div className="explore-magazine-compact-col">
                {/* Compact Card 1 (Circadian Rhythm) */}
                {slotBlogs.compactTop && (
                  <div className="explore-magazine-compact">
                    <div className="emc-image-wrapper">
                      <img src="https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&auto=format&fit=crop&q=80" alt="" className="emc-image" />
                    </div>
                    <div className="emc-content">
                      <div>
                        <span style={{
                          color: getCategoryStyles('Health').color,
                          backgroundColor: getCategoryStyles('Health').bg,
                          borderRadius: '6px',
                          padding: '0.15rem 0.4rem',
                          fontSize: '0.65rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px'
                        }}>
                          HEALTH
                        </span>
                      </div>
                      <Link to={`/blog/${slotBlogs.compactTop.slug}`}>
                        <h4 className="emc-title">Bio-Optimizing Your Circadian Rhythm</h4>
                      </Link>
                      <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.68rem', color: '#8c93a6', marginTop: 'auto' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}><Eye size={10} /> 3.1K views</span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}><Heart size={10} /> 240</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Compact Card 2 (Fractional Leadership) */}
                {slotBlogs.compactBottom && (
                  <div className="explore-magazine-compact">
                    <div className="emc-image-wrapper">
                      <img src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=80" alt="" className="emc-image" />
                    </div>
                    <div className="emc-content">
                      <div>
                        <span style={{
                          color: getCategoryStyles('Business').color,
                          backgroundColor: getCategoryStyles('Business').bg,
                          borderRadius: '6px',
                          padding: '0.15rem 0.4rem',
                          fontSize: '0.65rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px'
                        }}>
                          BUSINESS
                        </span>
                      </div>
                      <Link to={`/blog/${slotBlogs.compactBottom.slug}`}>
                        <h4 className="emc-title">The Rise of Fractional Leadership</h4>
                      </Link>
                      <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.68rem', color: '#8c93a6', marginTop: 'auto' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}><Eye size={10} /> 890 views</span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}><Heart size={10} /> 105</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Horizontal wide card (Flow State) */}
            {slotBlogs.wide && (
              <div className="explore-magazine-wide" style={{ marginBottom: '1rem' }}>
                <div className="emw-image-wrapper">
                  <img src="https://images.unsplash.com/photo-1591453089816-0fbb971b454c?w=800&auto=format&fit=crop&q=80" alt="" className="emw-image" />
                </div>
                <div className="emw-content">
                  <div className="emw-header">
                    <span style={{
                      color: getCategoryStyles('Motivation').color,
                      backgroundColor: getCategoryStyles('Motivation').bg,
                      borderRadius: '6px',
                      padding: '0.15rem 0.4rem',
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>
                      MOTIVATION
                    </span>
                    <span className="emw-date">Oct 18, 2023</span>
                  </div>
                  <Link to={`/blog/${slotBlogs.wide.slug}`}>
                    <h3 className="emw-title">Finding Your 'Flow State' in the Era of Infinite Distractions</h3>
                  </Link>
                  <p className="emw-snippet">
                    In a world of constant notifications and short attention spans, achieving uninterrupted focus has become a superpower. Here is how to reclaim your focus.
                  </p>
                  
                  <div className="efc-footer" style={{ borderTop: 'none', paddingTop: 0 }}>
                    <div className="efc-author">
                      <img src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80" alt="" className="efc-author-avatar" />
                      <span>Dr. Leo Brent</span>
                    </div>
                    <div className="efc-stats">
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}><Eye size={12} /> 8.5K views</span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}><MessageSquare size={12} /> 54</span>
                      <button style={{ background: 'none', border: 'none', color: '#8c93a6', cursor: 'pointer', paddingLeft: '0.5rem' }}><Bookmark size={14} /></button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Sidebar */}
          <div className="discovery-sidebar">
            {/* Weekly Popular */}
            <div className="explore-sidebar-card">
              <div className="sidebar-title-flex">
                <h3 className="sidebar-card-title">Weekly Popular</h3>
                <TrendingUp size={14} style={{ color: '#3b82f6' }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {/* Item 1 */}
                {slotBlogs.weeklyPopular1 && (
                  <div className="weekly-popular-item">
                    <span className="weekly-popular-rank">01</span>
                    <div style={{ minWidth: 0, flexGrow: 1 }}>
                      <Link to={`/blog/${slotBlogs.weeklyPopular1.slug}`}>
                        <h4 className="weekly-popular-title">Democratizing Carbon Capture: The Next 10 Years</h4>
                      </Link>
                      <div className="weekly-popular-meta">
                        12.8K Views · Business
                      </div>
                    </div>
                  </div>
                )}
                {/* Item 2 */}
                {slotBlogs.weeklyPopular2 && (
                  <div className="weekly-popular-item">
                    <span className="weekly-popular-rank">02</span>
                    <div style={{ minWidth: 0, flexGrow: 1 }}>
                      <Link to={`/blog/${slotBlogs.weeklyPopular2.slug}`}>
                        <h4 className="weekly-popular-title">Why Deep Learning Still Needs Human Logic</h4>
                      </Link>
                      <div className="weekly-popular-meta">
                        9.5K Views · AI
                      </div>
                    </div>
                  </div>
                )}
                {/* Item 3 */}
                {slotBlogs.weeklyPopular3 && (
                  <div className="weekly-popular-item">
                    <span className="weekly-popular-rank">03</span>
                    <div style={{ minWidth: 0, flexGrow: 1 }}>
                      <Link to={`/blog/${slotBlogs.weeklyPopular3.slug}`}>
                        <h4 className="weekly-popular-title">Sustainable Haute Couture: Luxury Reborn</h4>
                      </Link>
                      <div className="weekly-popular-meta">
                        7.8K Views · Lifestyle
                      </div>
                    </div>
                  </div>
                )}
                {/* Item 4 */}
                {slotBlogs.weeklyPopular4 && (
                  <div className="weekly-popular-item">
                    <span className="weekly-popular-rank">04</span>
                    <div style={{ minWidth: 0, flexGrow: 1 }}>
                      <Link to={`/blog/${slotBlogs.weeklyPopular4.slug}`}>
                        <h4 className="weekly-popular-title">Mastering Threads for Immersive Web Design</h4>
                      </Link>
                      <div className="weekly-popular-meta">
                        6.1K Views · Coding
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Trending Topics */}
            <div className="explore-sidebar-card">
              <div className="sidebar-title-flex">
                <h3 className="sidebar-card-title">Trending Topics</h3>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', margin: '-0.25rem' }}>
                {['GenerativeAI', 'Productivity', 'Web3', 'HealthyCoding', 'Cyberpunk', 'RemoteWork'].map((tag) => (
                  <button
                    key={tag}
                    className="trending-tag-outline"
                    onClick={() => navigate(`/blogs?search=${encodeURIComponent(tag)}`)}
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Top Writers */}
            <div className="explore-sidebar-card">
              <div className="sidebar-title-flex">
                <h3 className="sidebar-card-title">Top Writers</h3>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {/* Writer 1 (Alex Rivera) */}
                <div className="suggested-writer-row">
                  <div className="suggested-writer-info">
                    <img src={writerAlex.photoURL} alt="" className="suggested-writer-avatar" />
                    <div>
                      <span className="suggested-writer-name" style={{ cursor: 'pointer' }} onClick={() => navigate(`/profile/${writerAlex.uid}`)}>Alex Rivera</span>
                      <span className="suggested-writer-expertise">TECH & ETHICS</span>
                    </div>
                  </div>
                  <button
                    className="suggested-writer-btn"
                    style={followedWriters[writerAlex.uid] ? { background: '#ffffff', color: '#0b0d17' } : {}}
                    onClick={() => handleFollowToggle(writerAlex.uid)}
                  >
                    {followedWriters[writerAlex.uid] ? 'Following' : 'Follow'}
                  </button>
                </div>
                
                {/* Writer 2 (Sarah Chen) */}
                <div className="suggested-writer-row">
                  <div className="suggested-writer-info">
                    <img src={writerSarah.photoURL} alt="" className="suggested-writer-avatar" />
                    <div>
                      <span className="suggested-writer-name" style={{ cursor: 'pointer' }} onClick={() => navigate(`/profile/${writerSarah.uid}`)}>Sarah Chen</span>
                      <span className="suggested-writer-expertise">STARTUP STRATEGY</span>
                    </div>
                  </div>
                  <button
                    className="suggested-writer-btn"
                    style={followedWriters[writerSarah.uid] ? { background: '#ffffff', color: '#0b0d17' } : {}}
                    onClick={() => handleFollowToggle(writerSarah.uid)}
                  >
                    {followedWriters[writerSarah.uid] ? 'Following' : 'Follow'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════════ */}
        {/* SECTION 6: READING PICKS FOR EVERY MOOD                   */}
        {/* ═══════════════════════════════════════════════════════════ */}
        <section style={{ marginBottom: '4rem' }}>
          <div className="section-header-flex" style={{ flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '0.5rem' }}>
            <h2 className="section-title">Reading Picks For Every Mood</h2>
            <p className="section-subtitle" style={{ marginBottom: '1.5rem' }}>
              Short insights when you are busy, deep articles when you want to think.
            </p>
            <div className="mood-tabs-container">
              <button
                className={`mood-tab-btn ${activeMoodTab === 'quick' ? 'active' : ''}`}
                onClick={() => setActiveMoodTab('quick')}
              >
                Quick Reads
              </button>
              <button
                className={`mood-tab-btn ${activeMoodTab === 'deep' ? 'active' : ''}`}
                onClick={() => setActiveMoodTab('deep')}
              >
                Deep Dives
              </button>
            </div>
          </div>

          <div className="mood-grid">
            {activeMoodTab === 'quick' ? (
              <>
                {/* Quick 1 */}
                {slotBlogs.quick1 && (
                  <div className="explore-editors-picks-card">
                    <div className="eep-image-wrapper" style={{ height: '130px' }}>
                      <img src={slotBlogs.quick1.coverImageUrl} alt="" className="eep-image" />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                      <span style={{ fontSize: '0.62rem', fontWeight: 700, color: getCategoryStyles(slotBlogs.quick1.category).color, textTransform: 'uppercase', marginBottom: '0.25rem' }}>
                        Quick Guide
                      </span>
                      <Link to={`/blog/${slotBlogs.quick1.slug}`}>
                        <h4 className="eep-title" style={{ fontSize: '0.9rem', margin: '0.25rem 0' }}>{slotBlogs.quick1.title}</h4>
                      </Link>
                      <div className="eep-footer" style={{ marginTop: 'auto', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.5rem' }}>
                        <span>{slotBlogs.quick1.viewsCount} views</span>
                        <span>❤️ {slotBlogs.quick1.likesCount}</span>
                      </div>
                    </div>
                  </div>
                )}
                {/* Quick 2 */}
                {slotBlogs.quick2 && (
                  <div className="explore-editors-picks-card">
                    <div className="eep-image-wrapper" style={{ height: '130px' }}>
                      <img src={slotBlogs.quick2.coverImageUrl} alt="" className="eep-image" />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                      <span style={{ fontSize: '0.62rem', fontWeight: 700, color: getCategoryStyles(slotBlogs.quick2.category).color, textTransform: 'uppercase', marginBottom: '0.25rem' }}>
                        Quick Guide
                      </span>
                      <Link to={`/blog/${slotBlogs.quick2.slug}`}>
                        <h4 className="eep-title" style={{ fontSize: '0.9rem', margin: '0.25rem 0' }}>{slotBlogs.quick2.title}</h4>
                      </Link>
                      <div className="eep-footer" style={{ marginTop: 'auto', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.5rem' }}>
                        <span>{slotBlogs.quick2.viewsCount} views</span>
                        <span>❤️ {slotBlogs.quick2.likesCount}</span>
                      </div>
                    </div>
                  </div>
                )}
                {/* Quick 3 */}
                {slotBlogs.quick3 && (
                  <div className="explore-editors-picks-card">
                    <div className="eep-image-wrapper" style={{ height: '130px' }}>
                      <img src={slotBlogs.quick3.coverImageUrl} alt="" className="eep-image" />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                      <span style={{ fontSize: '0.62rem', fontWeight: 700, color: getCategoryStyles(slotBlogs.quick3.category).color, textTransform: 'uppercase', marginBottom: '0.25rem' }}>
                        Short Insight
                      </span>
                      <Link to={`/blog/${slotBlogs.quick3.slug}`}>
                        <h4 className="eep-title" style={{ fontSize: '0.9rem', margin: '0.25rem 0' }}>{slotBlogs.quick3.title}</h4>
                      </Link>
                      <div className="eep-footer" style={{ marginTop: 'auto', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.5rem' }}>
                        <span>{slotBlogs.quick3.viewsCount} views</span>
                        <span>❤️ {slotBlogs.quick3.likesCount}</span>
                      </div>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <>
                {/* Deep 1 */}
                {slotBlogs.deep1 && (
                  <div className="explore-recommended-card">
                    <div className="erc-image-wrapper" style={{ height: '140px' }}>
                      <img src={slotBlogs.deep1.coverImageUrl} alt="" className="erc-image" />
                    </div>
                    <div className="erc-content" style={{ padding: '1rem' }}>
                      <span style={{ fontSize: '0.62rem', fontWeight: 700, color: getCategoryStyles(slotBlogs.deep1.category).color, textTransform: 'uppercase' }}>
                        Deep Dive
                      </span>
                      <Link to={`/blog/${slotBlogs.deep1.slug}`}>
                        <h4 className="erc-title" style={{ fontSize: '1rem', margin: '0.5rem 0' }}>{slotBlogs.deep1.title}</h4>
                      </Link>
                      <p style={{ fontSize: '0.75rem', color: '#8c93a6', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', marginBottom: '1rem', lineHeight: 1.4 }}>
                        {slotBlogs.deep1.shortDescription}
                      </p>
                      <div className="erc-footer" style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.5rem' }}>
                        <span>{slotBlogs.deep1.viewsCount} views</span>
                        <span>💬 {slotBlogs.deep1.commentsCount} comments</span>
                      </div>
                    </div>
                  </div>
                )}
                {/* Deep 2 */}
                {slotBlogs.deep2 && (
                  <div className="explore-recommended-card">
                    <div className="erc-image-wrapper" style={{ height: '140px' }}>
                      <img src={slotBlogs.deep2.coverImageUrl} alt="" className="erc-image" />
                    </div>
                    <div className="erc-content" style={{ padding: '1rem' }}>
                      <span style={{ fontSize: '0.62rem', fontWeight: 700, color: getCategoryStyles(slotBlogs.deep2.category).color, textTransform: 'uppercase' }}>
                        Editorial
                      </span>
                      <Link to={`/blog/${slotBlogs.deep2.slug}`}>
                        <h4 className="erc-title" style={{ fontSize: '1rem', margin: '0.5rem 0' }}>{slotBlogs.deep2.title}</h4>
                      </Link>
                      <p style={{ fontSize: '0.75rem', color: '#8c93a6', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', marginBottom: '1rem', lineHeight: 1.4 }}>
                        {slotBlogs.deep2.shortDescription}
                      </p>
                      <div className="erc-footer" style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.5rem' }}>
                        <span>{slotBlogs.deep2.viewsCount} views</span>
                        <span>💬 {slotBlogs.deep2.commentsCount} comments</span>
                      </div>
                    </div>
                  </div>
                )}
                {/* Deep 3 */}
                {slotBlogs.deep3 && (
                  <div className="explore-recommended-card">
                    <div className="erc-image-wrapper" style={{ height: '140px' }}>
                      <img src={slotBlogs.deep3.coverImageUrl} alt="" className="erc-image" />
                    </div>
                    <div className="erc-content" style={{ padding: '1rem' }}>
                      <span style={{ fontSize: '0.62rem', fontWeight: 700, color: getCategoryStyles(slotBlogs.deep3.category).color, textTransform: 'uppercase' }}>
                        Long Form
                      </span>
                      <Link to={`/blog/${slotBlogs.deep3.slug}`}>
                        <h4 className="erc-title" style={{ fontSize: '1rem', margin: '0.5rem 0' }}>{slotBlogs.deep3.title}</h4>
                      </Link>
                      <p style={{ fontSize: '0.75rem', color: '#8c93a6', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', marginBottom: '1rem', lineHeight: 1.4 }}>
                        {slotBlogs.deep3.shortDescription}
                      </p>
                      <div className="erc-footer" style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.5rem' }}>
                        <span>{slotBlogs.deep3.viewsCount} views</span>
                        <span>💬 {slotBlogs.deep3.commentsCount} comments</span>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════ */}
        {/* SECTION 7: EDITOR'S PICKS                                  */}
        {/* ═══════════════════════════════════════════════════════════ */}
        <section style={{ marginBottom: '4rem' }}>
          <div className="section-header-flex" style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '0.75rem', marginBottom: '2rem' }}>
            <div>
              <h2 className="section-title">Editor's Picks</h2>
              <p className="section-subtitle">Compelling ideas and deeply researched stories selected by our curation board.</p>
            </div>
          </div>

          <div className="explore-editors-picks-grid">
            {/* Pick 1 */}
            {slotBlogs.editorsPick1 && (
              <div className="explore-editors-picks-card">
                <div className="eep-image-wrapper">
                  <img src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80" alt="" className="eep-image" />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                  <div style={{ marginBottom: '0.25rem' }}>
                    <span style={{
                      color: getCategoryStyles('Education').color,
                      backgroundColor: getCategoryStyles('Education').bg,
                      borderRadius: '6px',
                      padding: '0.15rem 0.4rem',
                      fontSize: '0.62rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>
                      EDUCATION
                    </span>
                  </div>
                  <Link to={`/blog/${slotBlogs.editorsPick1.slug}`}>
                    <h4 className="eep-title">The Future of AI-Assisted Learning</h4>
                  </Link>
                  <div className="eep-footer">
                    <span>By Sarah Jonas · 3.1K views</span>
                  </div>
                </div>
              </div>
            )}

            {/* Pick 2 */}
            {slotBlogs.editorsPick2 && (
              <div className="explore-editors-picks-card">
                <div className="eep-image-wrapper">
                  <img src="https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&auto=format&fit=crop&q=80" alt="" className="eep-image" />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                  <div style={{ marginBottom: '0.25rem' }}>
                    <span style={{
                      color: getCategoryStyles('Career').color,
                      backgroundColor: getCategoryStyles('Career').bg,
                      borderRadius: '6px',
                      padding: '0.15rem 0.4rem',
                      fontSize: '0.62rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>
                      CAREER
                    </span>
                  </div>
                  <Link to={`/blog/${slotBlogs.editorsPick2.slug}`}>
                    <h4 className="eep-title">Navigating Mid-Career Shifts in Tech</h4>
                  </Link>
                  <div className="eep-footer">
                    <span>By Tom Hiddell · 2.4K views</span>
                  </div>
                </div>
              </div>
            )}

            {/* Pick 3 */}
            {slotBlogs.editorsPick3 && (
              <div className="explore-editors-picks-card">
                <div className="eep-image-wrapper">
                  <img src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&auto=format&fit=crop&q=80" alt="" className="eep-image" />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                  <div style={{ marginBottom: '0.25rem' }}>
                    <span style={{
                      color: getCategoryStyles('News').color,
                      backgroundColor: getCategoryStyles('News').bg,
                      borderRadius: '6px',
                      padding: '0.15rem 0.4rem',
                      fontSize: '0.62rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>
                      NEWS
                    </span>
                  </div>
                  <Link to={`/blog/${slotBlogs.editorsPick3.slug}`}>
                    <h4 className="eep-title">Global Impact of Digital Nomadism</h4>
                  </Link>
                  <div className="eep-footer">
                    <span>By Mia Wang · 1.7K views</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════ */}
        {/* SECTION 8: RECOMMENDED FOR YOU                             */}
        {/* ═══════════════════════════════════════════════════════════ */}
        <section style={{ marginBottom: '4rem' }}>
          <div className="section-header-flex" style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '0.75rem', marginBottom: '2rem' }}>
            <div>
              <h2 className="section-title">Recommended For You</h2>
              <p className="section-subtitle">Tailored suggestions based on what is trending in your interest circles.</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
              <Link to="/blogs" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#22d3ee', fontSize: '0.9rem', fontWeight: 600 }}>
                See All <ArrowRight size={16} />
              </Link>
              <div className="carousel-controls">
                <button className="carousel-btn" onClick={() => scrollCarousel(recommendedRef, 'left')}><ChevronLeft size={16} /></button>
                <button className="carousel-btn" onClick={() => scrollCarousel(recommendedRef, 'right')}><ChevronRight size={16} /></button>
              </div>
            </div>
          </div>

          <div className="explore-carousel-track" ref={recommendedRef}>
            {/* Rec 1 */}
            {slotBlogs.recommended1 && (
              <div className="explore-recommended-card" style={{ minWidth: '340px', flexShrink: 0 }}>
                <div className="erc-image-wrapper">
                  <img src="https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=80" alt="" className="erc-image" />
                </div>
                <div className="erc-content">
                  <div>
                    <span style={{
                      color: getCategoryStyles('Coding').color,
                      backgroundColor: getCategoryStyles('Coding').bg,
                      borderRadius: '6px',
                      padding: '0.15rem 0.4rem',
                      fontSize: '0.62rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>
                      CODING
                    </span>
                  </div>
                  <Link to={`/blog/${slotBlogs.recommended1.slug}`}>
                    <h4 className="erc-title">Clean Code Architecture in React 19</h4>
                  </Link>
                  <div className="erc-footer">
                    <span>12.2K Views</span>
                    <button style={{ background: 'none', border: 'none', color: '#8c93a6', cursor: 'pointer' }}><Bookmark size={14} /></button>
                  </div>
                </div>
              </div>
            )}

            {/* Rec 2 */}
            {slotBlogs.recommended2 && (
              <div className="explore-recommended-card" style={{ minWidth: '340px', flexShrink: 0 }}>
                <div className="erc-image-wrapper">
                  <img src="https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&auto=format&fit=crop&q=80" alt="" className="erc-image" />
                </div>
                <div className="erc-content">
                  <div>
                    <span style={{
                      color: getCategoryStyles('Health').color,
                      backgroundColor: getCategoryStyles('Health').bg,
                      borderRadius: '6px',
                      padding: '0.15rem 0.4rem',
                      fontSize: '0.62rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>
                      HEALTH
                    </span>
                  </div>
                  <Link to={`/blog/${slotBlogs.recommended2.slug}`}>
                    <h4 className="erc-title">Data-Driven Fitness: Myths vs Reality</h4>
                  </Link>
                  <div className="erc-footer">
                    <span>5.8K Views</span>
                    <button style={{ background: 'none', border: 'none', color: '#8c93a6', cursor: 'pointer' }}><Bookmark size={14} /></button>
                  </div>
                </div>
              </div>
            )}

            {/* Rec 3 */}
            {slotBlogs.recommended3 && (
              <div className="explore-recommended-card" style={{ minWidth: '340px', flexShrink: 0 }}>
                <div className="erc-image-wrapper">
                  <img src="https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=800&auto=format&fit=crop&q=80" alt="" className="erc-image" />
                </div>
                <div className="erc-content">
                  <div>
                    <span style={{
                      color: getCategoryStyles('Business').color,
                      backgroundColor: getCategoryStyles('Business').bg,
                      borderRadius: '6px',
                      padding: '0.15rem 0.4rem',
                      fontSize: '0.62rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>
                      BUSINESS
                    </span>
                  </div>
                  <Link to={`/blog/${slotBlogs.recommended3.slug}`}>
                    <h4 className="erc-title">Scaling to Seven Figures: Startup Stories</h4>
                  </Link>
                  <div className="erc-footer">
                    <span>9.1K Views</span>
                    <button style={{ background: 'none', border: 'none', color: '#8c93a6', cursor: 'pointer' }}><Bookmark size={14} /></button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════ */}
        {/* SECTION 9: NEW FROM WRITERS YOU FOLLOW                    */}
        {/* ═══════════════════════════════════════════════════════════ */}
        <section style={{ marginBottom: '4rem' }}>
          <div className="section-header-flex">
            <div>
              <h2 className="section-title">New From Writers You Follow</h2>
              <p className="section-subtitle">Catch up on the latest stories published by the creators you follow.</p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
            {followedWritersBlogs.length > 0 ? (
              followedWritersBlogs.slice(0, 3).map((blog, idx) => (
                <div key={idx} className="explore-magazine-compact" style={{ width: 'calc(50% - 0.75rem)', height: '160px' }}>
                  <div className="emc-image-wrapper" style={{ width: '150px' }}>
                    <img src={blog.coverImageUrl} alt="" className="emc-image" />
                  </div>
                  <div className="emc-content" style={{ padding: '1.25rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
                      <img src={blog.author?.photoURL} alt="" style={{ width: '18px', height: '18px', borderRadius: '50%' }} />
                      <span style={{ fontSize: '0.72rem', color: '#ffffff', fontWeight: 600 }}>{blog.author?.name}</span>
                      <span className="badge badge-primary" style={{ fontSize: '0.55rem', padding: '0.1rem 0.3rem', border: '1px solid rgba(34,211,238,0.2)' }}>Followed</span>
                    </div>
                    <Link to={`/blog/${blog.slug}`}>
                      <h4 className="emc-title" style={{ fontSize: '0.95rem', margin: '0.2rem 0 0.5rem' }}>{blog.title}</h4>
                    </Link>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                      <span style={{ fontSize: '0.7rem', color: '#8c93a6' }}>{blog.viewsCount} views</span>
                      <button className="continue-btn" onClick={() => navigate(`/blog/${blog.slug}`)}>Read</button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="writers-empty-state">
                <p className="writers-empty-text">Follow writers to see their latest stories here.</p>
                <button className="writers-explore-btn" onClick={() => navigate('/writers')}>
                  Explore Writers <ArrowRight size={14} />
                </button>
              </div>
            )}
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════ */}
        {/* SECTION 10: POPULAR TAGS WITH BLOG PREVIEW                 */}
        {/* ═══════════════════════════════════════════════════════════ */}
        <section style={{ marginBottom: '4rem' }}>
          <div className="section-header-flex">
            <div>
              <h2 className="section-title">Popular Tags With Blog Preview</h2>
              <p className="section-subtitle">Browse through top trending tags and read summaries of featured blogs.</p>
            </div>
          </div>

          <div className="popular-tags-grid">
            {/* Tag 1 (#React / Coding) */}
            <div className="tag-preview-card">
              <div className="tag-preview-header">
                <span className="tag-preview-name">#Coding</span>
                <span className="tag-preview-count">{blogs.filter(b => b.category === 'Coding').length} blogs</span>
              </div>
              <div className="tag-preview-list">
                {slotBlogs.tagReactList?.map((blog, idx) => (
                  <Link key={idx} to={`/blog/${blog.slug}`} className="tag-preview-item">
                    • {blog.title}
                  </Link>
                ))}
              </div>
              <button className="tag-explore-btn" onClick={() => navigate('/blogs?search=Coding')}>Explore Tag</button>
            </div>

            {/* Tag 2 (#AI) */}
            <div className="tag-preview-card">
              <div className="tag-preview-header">
                <span className="tag-preview-name">#AI</span>
                <span className="tag-preview-count">{blogs.filter(b => b.category === 'AI').length} blogs</span>
              </div>
              <div className="tag-preview-list">
                {slotBlogs.tagAIList?.map((blog, idx) => (
                  <Link key={idx} to={`/blog/${blog.slug}`} className="tag-preview-item">
                    • {blog.title}
                  </Link>
                ))}
              </div>
              <button className="tag-explore-btn" onClick={() => navigate('/blogs?search=AI')}>Explore Tag</button>
            </div>

            {/* Tag 3 (#Startup / Business) */}
            <div className="tag-preview-card">
              <div className="tag-preview-header">
                <span className="tag-preview-name">#Startup</span>
                <span className="tag-preview-count">{blogs.filter(b => b.category === 'Business').length} blogs</span>
              </div>
              <div className="tag-preview-list">
                {slotBlogs.tagDesignList?.map((blog, idx) => (
                  <Link key={idx} to={`/blog/${blog.slug}`} className="tag-preview-item">
                    • {blog.title}
                  </Link>
                ))}
              </div>
              <button className="tag-explore-btn" onClick={() => navigate('/blogs?search=Business')}>Explore Tag</button>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════ */}
        {/* SECTION 11: EXPLORE CTA                                    */}
        {/* ═══════════════════════════════════════════════════════════ */}
        <section style={{ marginBottom: '5rem' }}>
          <div className="explore-cta-container">
            <h3 className="cta-title">Ready to share your story?</h3>
            <p className="cta-subtitle">
              Join BlogVerse and publish ideas that readers can discover, discuss, and remember.
            </p>
            <div className="cta-buttons">
              <button className="writers-explore-btn" style={{ padding: '0.75rem 1.75rem' }} onClick={() => navigate('/write')}>
                Write a Blog
              </button>
              <button className="tag-explore-btn" style={{ padding: '0.75rem 1.75rem', fontSize: '0.88rem' }} onClick={() => navigate('/writers')}>
                Explore Writers
              </button>
            </div>
          </div>
        </section>

      </div>
      <BackToTop />
    </div>
  );
}
