import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Users, Trophy, TrendingUp, Zap, MessageSquare, Heart, Bookmark, 
  Crown, HelpCircle, BookOpen, Flame, PenLine, Lock, Check, Search, 
  X, Calendar, ArrowRight, Award, GraduationCap, Briefcase
} from 'lucide-react';
import { INITIAL_BADGES, RECENT_BADGE_WINNERS, TOP_BADGE_EARNERS } from '../firebase/communityData';
import { useAuth } from '../hooks/useAuth';

export default function Badges() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Badge list and interaction states
  const [badges, setBadges] = useState([]);
  const [selectedBadge, setSelectedBadge] = useState(null); // Modal overlay trigger
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [rarityFilter, setRarityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    // Load badges from localStorage or seed
    const storedBadges = localStorage.getItem('bv_badges');
    if (storedBadges) {
      setBadges(JSON.parse(storedBadges));
    } else {
      localStorage.setItem('bv_badges', JSON.stringify(INITIAL_BADGES));
      setBadges(INITIAL_BADGES);
    }
  }, []);

  // Icon Render Helper
  const renderBadgeIcon = (iconName, size = 20) => {
    switch (iconName) {
      case 'Users': return <Users size={size} />;
      case 'Trophy': return <Trophy size={size} />;
      case 'TrendingUp': return <TrendingUp size={size} />;
      case 'Zap': return <Zap size={size} />;
      case 'MessageSquare': return <MessageSquare size={size} />;
      case 'Heart': return <Heart size={size} />;
      case 'Bookmark': return <Bookmark size={size} />;
      case 'Crown': return <Crown size={size} />;
      case 'HelpCircle': return <HelpCircle size={size} />;
      case 'BookOpen': return <BookOpen size={size} />;
      case 'Flame': return <Flame size={size} />;
      case 'PenLine': return <PenLine size={size} />;
      default: return <Award size={size} />;
    }
  };

  // Filter & Search Logic
  const filteredBadges = badges.filter(badge => {
    const matchesSearch = 
      badge.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      badge.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      badge.requirement.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = categoryFilter === 'All' || badge.category === categoryFilter;
    const matchesRarity = rarityFilter === 'All' || badge.rarity === rarityFilter;
    
    let matchesStatus = true;
    if (statusFilter === 'Unlocked') matchesStatus = badge.unlocked === true;
    if (statusFilter === 'Locked') matchesStatus = badge.unlocked === false;

    return matchesSearch && matchesCategory && matchesRarity && matchesStatus;
  });

  // Featured Badges selection
  const featuredBadges = badges.filter(b => 
    ["Best Content Creator of the Week", "1K Followers Creator", "Challenge Winner", "Trending Voice", "Reader Favorite", "Topic Expert"].includes(b.name)
  );

  return (
    <div style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)', paddingBottom: '6rem' }}>
      
      {/* ═══════════════════════════════════════════════════════ */}
      {/* 1. HERO SECTION                                         */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section style={{
        padding: '5rem 0 4.5rem',
        background: 'radial-gradient(circle at 50% 10%, rgba(139, 92, 246, 0.12), transparent 60%), radial-gradient(circle at 80% 80%, rgba(236, 72, 153, 0.08), transparent 50%), var(--hero-gradient)',
        borderBottom: '1px solid var(--border-color)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute', top: '15%', left: '8%', width: '350px', height: '350px',
          borderRadius: '50%', background: 'linear-gradient(135deg, rgba(34, 211, 238, 0.1), rgba(167, 139, 250, 0.05))',
          filter: 'blur(90px)', pointerEvents: 'none'
        }} />

        <div className="container" style={{
          display: 'grid',
          gridTemplateColumns: '1.25fr 0.75fr',
          gap: '3rem',
          alignItems: 'center'
        }}>
          <div>
            <span className="badge badge-primary" style={{ marginBottom: '1.25rem', letterSpacing: '2px', fontSize: '0.72rem', background: 'rgba(167, 139, 250, 0.15)', border: '1px solid rgba(167, 139, 250, 0.3)' }}>
              <Award size={12} style={{ marginRight: '5px', color: 'var(--warning)' }} />
              CREATOR AWARDS & BADGES
            </span>
            <h1 className="section-heading" style={{
              fontSize: 'clamp(2.5rem, 5.5vw, 4rem)',
              lineHeight: 1.1,
              letterSpacing: '-1.5px',
              marginBottom: '1rem',
              background: 'linear-gradient(135deg, #ffffff 40%, var(--accent-purple) 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              Earn Badges. Build Your Creator Identity.
            </h1>
            <p style={{
              color: 'var(--text-secondary)',
              fontSize: 'clamp(1rem, 2.5vw, 1.25rem)',
              lineHeight: 1.6,
              maxWidth: '650px',
              marginBottom: '2.5rem'
            }}>
              Celebrate your writing milestones, community impact, engagement, consistency, and creator growth on BlogVerse.
            </p>

            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <a href="#all-badges-section" className="btn btn-primary" style={{ gap: '0.5rem', borderRadius: '25px', padding: '0.75rem 1.75rem' }}>
                Explore Badges
              </a>
              <Link to="/write" className="btn btn-secondary" style={{ gap: '0.5rem', borderRadius: '25px', padding: '0.75rem 1.75rem', border: '1px solid var(--border-color)' }}>
                Start Writing
              </Link>
              <a href="#earners-leaderboard" className="btn btn-secondary" style={{ gap: '0.5rem', borderRadius: '25px', padding: '0.75rem 1.75rem', border: '1px solid var(--border-color)' }}>
                View Top Earners
              </a>
            </div>
          </div>

          {/* Floating Badges Montage */}
          <div style={{ display: 'flex', justifyContent: 'center', position: 'relative' }}>
            <div className="glass" style={{
              width: '100%',
              maxWidth: '360px',
              padding: '2.25rem',
              borderRadius: '24px',
              border: '1px solid rgba(167, 139, 250, 0.3)',
              background: 'linear-gradient(135deg, rgba(167, 139, 250, 0.08), rgba(0, 0, 0, 0.45))',
              boxShadow: '0 20px 40px rgba(167, 139, 250, 0.15)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '1.25rem'
            }}>
              <div style={{
                width: '72px',
                height: '72px',
                borderRadius: '50%',
                backgroundColor: 'rgba(245, 158, 11, 0.15)',
                border: '2px solid var(--warning)',
                color: 'var(--warning)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 20px rgba(245, 158, 11, 0.25)'
              }}>
                <Crown size={36} />
              </div>
              <div style={{ textAlign: 'center' }}>
                <h4 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>Legendary Creator Identity</h4>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '6px', lineHeight: 1.4, marginBottom: 0 }}>
                  Publish, gain followers, and win writing prompt challenges to claim gold-accented badges.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                <span style={{ fontSize: '0.62rem', fontWeight: 800, padding: '4px 8px', borderRadius: '8px', backgroundColor: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)' }}>
                  Common
                </span>
                <span style={{ fontSize: '0.62rem', fontWeight: 800, padding: '4px 8px', borderRadius: '8px', backgroundColor: 'rgba(34, 211, 238, 0.1)', color: 'var(--accent-cyan)' }}>
                  Rare
                </span>
                <span style={{ fontSize: '0.62rem', fontWeight: 800, padding: '4px 8px', borderRadius: '8px', backgroundColor: 'rgba(167, 139, 250, 0.1)', color: 'var(--accent-purple)' }}>
                  Epic
                </span>
                <span style={{ fontSize: '0.62rem', fontWeight: 800, padding: '4px 8px', borderRadius: '8px', backgroundColor: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning)' }}>
                  Legendary
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* 2. BADGE STATS STRIP                                    */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section className="container" style={{ marginTop: '-2rem', position: 'relative', zIndex: 10 }}>
        <div className="glass" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '1.5rem',
          padding: '1.5rem 2rem',
          borderRadius: '24px',
          border: '1px solid var(--border-color)',
          textAlign: 'center',
          boxShadow: 'var(--shadow-lg)'
        }}>
          <div>
            <h3 style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--primary)' }}>14</h3>
            <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: '0.25rem' }}>
              Total Badges
            </p>
          </div>
          <div style={{ borderLeft: '1px solid var(--border-color)' }}>
            <h3 style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--accent-cyan)' }}>320+</h3>
            <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: '0.25rem' }}>
              Badges Awarded
            </p>
          </div>
          <div style={{ borderLeft: '1px solid var(--border-color)' }}>
            <h3 style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--warning)' }}>120+</h3>
            <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: '0.25rem' }}>
              Badge Earners
            </p>
          </div>
          <div style={{ borderLeft: '1px solid var(--border-color)' }}>
            <h3 style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--accent-purple)' }}>4</h3>
            <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: '0.25rem' }}>
              Rarity Levels
            </p>
          </div>
          <div style={{ borderLeft: '1px solid var(--border-color)' }}>
            <h3 style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--success)' }}>7</h3>
            <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: '0.25rem' }}>
              Badge Categories
            </p>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* 3. FEATURED BADGES                                      */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section className="container" style={{ marginTop: '5rem' }}>
        <div style={{ marginBottom: '2rem' }}>
          <h2 className="section-heading" style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Trophy size={22} className="text-primary" />
            Featured Creator Badges
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            The most sought-after badges representing outstanding consistency and top community impact.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '1.5rem'
        }}>
          {featuredBadges.map(badge => (
            <div
              key={badge.id}
              className="glass"
              style={{
                padding: '1.5rem',
                borderRadius: '20px',
                border: `1.5px solid ${badge.unlocked ? badge.border : 'var(--border-color)'}`,
                boxShadow: badge.unlocked ? `0 6px 20px rgba(245, 158, 11, 0.15)` : 'none',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
                transition: 'transform 0.2s'
              }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{
                  width: '42px', height: '42px', borderRadius: '50%',
                  backgroundColor: badge.unlocked ? badge.color : 'rgba(255,255,255,0.03)',
                  color: badge.unlocked ? badge.border : 'var(--text-muted)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  border: `2px solid ${badge.unlocked ? badge.border : 'var(--border-color)'}`
                }}>
                  {badge.unlocked ? renderBadgeIcon(badge.icon, 22) : <Lock size={18} />}
                </div>
                <span style={{ 
                  fontSize: '0.65rem', fontWeight: 800, color: badge.border, 
                  textTransform: 'uppercase', letterSpacing: '0.5px' 
                }}>
                  {badge.rarity}
                </span>
              </div>

              <div>
                <h4 style={{ fontSize: '0.98rem', fontWeight: 800, margin: 0 }}>{badge.name}</h4>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', marginTop: '2px' }}>
                  Req: {badge.requirement}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 'auto' }}>
                <span>Earners: <strong>{badge.assignedUsersCount} writers</strong></span>
                <button
                  onClick={() => setSelectedBadge(badge)}
                  style={{
                    background: 'none', border: 'none', padding: 0, color: 'var(--primary)',
                    fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.2rem'
                  }}
                >
                  View Earners <ArrowRight size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* 4. BADGE CATEGORIES / FILTERS                           */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section id="all-badges-section" className="container" style={{ marginTop: '5rem' }}>
        <div className="glass" style={{
          padding: '2rem',
          borderRadius: '24px',
          border: '1px solid var(--border-color)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.5rem',
          marginBottom: '2.5rem',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0 }}>Search & Filter Badges</h3>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1.2fr 1fr 1fr 1fr',
            gap: '1.25rem'
          }} className="filters-responsive-row">
            {/* Search Input */}
            <div style={{ position: 'relative' }}>
              <Search size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="text"
                placeholder="Search badges by name, category..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.65rem 1rem 0.65rem 2.5rem',
                  borderRadius: '12px',
                  backgroundColor: 'rgba(0,0,0,0.2)',
                  border: '1px solid var(--border-color)',
                  color: '#ffffff',
                  fontSize: '0.82rem'
                }}
              />
            </div>

            {/* Category Filter */}
            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
              style={{
                padding: '0.65rem 1rem',
                borderRadius: '12px',
                backgroundColor: 'rgba(0,0,0,0.2)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-secondary)',
                fontSize: '0.82rem',
                cursor: 'pointer'
              }}
            >
              <option value="All">All Categories</option>
              <option value="Writer Growth">Writer Growth</option>
              <option value="Content Quality">Content Quality</option>
              <option value="Engagement">Engagement</option>
              <option value="Consistency">Consistency</option>
              <option value="Challenge">Challenge</option>
              <option value="Community">Community</option>
              <option value="Leadership">Leadership</option>
            </select>

            {/* Rarity Filter */}
            <select
              value={rarityFilter}
              onChange={e => setRarityFilter(e.target.value)}
              style={{
                padding: '0.65rem 1rem',
                borderRadius: '12px',
                backgroundColor: 'rgba(0,0,0,0.2)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-secondary)',
                fontSize: '0.82rem',
                cursor: 'pointer'
              }}
            >
              <option value="All">All Rarity</option>
              <option value="Common">Common</option>
              <option value="Rare">Rare</option>
              <option value="Epic">Epic</option>
              <option value="Legendary">Legendary</option>
            </select>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              style={{
                padding: '0.65rem 1rem',
                borderRadius: '12px',
                backgroundColor: 'rgba(0,0,0,0.2)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-secondary)',
                fontSize: '0.82rem',
                cursor: 'pointer'
              }}
            >
              <option value="All">All Status (Locked/Unlocked)</option>
              <option value="Unlocked">Unlocked Only</option>
              <option value="Locked">Locked Only</option>
            </select>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════ */}
        {/* 5. ALL BADGES GRID                                      */}
        {/* ═══════════════════════════════════════════════════════ */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
          gap: '1.5rem'
        }}>
          {filteredBadges.map(badge => {
            const pct = Math.round((badge.progress.current / badge.progress.target) * 100);

            return (
              <div
                key={badge.id}
                className="glass"
                style={{
                  padding: '1.5rem',
                  borderRadius: '20px',
                  border: `1.5px solid ${badge.unlocked ? badge.border : 'var(--border-color)'}`,
                  boxShadow: badge.unlocked ? `0 4px 15px rgba(245, 158, 11, 0.15)` : 'none',
                  opacity: badge.unlocked ? 1 : 0.75,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.75rem',
                  transition: 'transform 0.2s'
                }}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-3px)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{
                    width: '38px', height: '38px', borderRadius: '50%',
                    backgroundColor: badge.unlocked ? badge.color : 'rgba(255,255,255,0.03)',
                    color: badge.unlocked ? badge.border : 'var(--text-muted)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    border: `1.5px solid ${badge.unlocked ? badge.border : 'var(--border-color)'}`
                  }}>
                    {badge.unlocked ? renderBadgeIcon(badge.icon, 20) : <Lock size={16} />}
                  </div>

                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <span className="badge badge-secondary" style={{ fontSize: '0.58rem' }}>{badge.category}</span>
                    <span style={{ 
                      fontSize: '0.62rem', fontWeight: 800, color: badge.border,
                      textTransform: 'uppercase', letterSpacing: '0.5px'
                    }}>
                      {badge.rarity}
                    </span>
                  </div>
                </div>

                <div>
                  <h4 style={{ fontSize: '0.92rem', fontWeight: 800, margin: 0 }}>{badge.name}</h4>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.3, marginTop: '4px', height: '48px', overflow: 'hidden' }}>
                    {badge.description}
                  </p>
                  <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginTop: '6px' }}>
                    Req: {badge.requirement}
                  </span>
                </div>

                {/* Progress bar or Unlock label */}
                <div style={{ marginTop: 'auto', paddingTop: '0.5rem' }}>
                  {badge.unlocked ? (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{
                        fontSize: '0.7rem', fontWeight: 700, color: 'var(--success)',
                        display: 'flex', alignItems: 'center', gap: '0.2rem'
                      }}>
                        <Check size={12} /> Unlocked
                      </span>
                      <button
                        onClick={() => setSelectedBadge(badge)}
                        className="btn btn-secondary btn-sm"
                        style={{ padding: '0.25rem 0.6rem', fontSize: '0.68rem', borderRadius: '10px', border: '1px solid var(--border-color)' }}
                      >
                        View Earners
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                        <span>Progress:</span>
                        <span>{badge.progress.current} / {badge.progress.target}</span>
                      </div>
                      <div style={{ width: '100%', height: '4px', backgroundColor: 'var(--border-color)', borderRadius: '2px', overflow: 'hidden' }}>
                        <div style={{ width: `${pct}%`, height: '100%', backgroundColor: 'var(--primary)', transition: 'width 0.3s' }} />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* 7. RECENT BADGE WINNERS                                 */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section className="container" style={{ marginTop: '5rem' }}>
        <div style={{ marginBottom: '2.5rem' }}>
          <h2 className="section-heading" style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Flame size={22} style={{ color: 'var(--warning)' }} />
            Recent Badge Winners
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Realtime feed of writers earning achievements across writing challenges and platform metrics.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '1.5rem'
        }}>
          {RECENT_BADGE_WINNERS.map((log) => (
            <div
              key={log.id}
              className="glass"
              style={{
                padding: '1.5rem',
                borderRadius: '18px',
                border: '1px solid var(--border-color)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <img 
                    src={log.avatar} 
                    alt={log.name} 
                    style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }}
                  />
                  <div>
                    <h4 style={{ fontSize: '0.85rem', fontWeight: 800, margin: 0 }}>{log.name}</h4>
                    <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'block' }}>{log.date}</span>
                  </div>
                </div>
                <span className="badge badge-primary" style={{ fontSize: '0.62rem', background: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning)', border: '1px solid rgba(245, 158, 11, 0.2)' }}>
                  {log.badgeName}
                </span>
              </div>

              <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.4, margin: '4px 0 0' }}>
                {log.achievement}
              </p>

              <Link
                to={`/profile/${log.profileSlug}`}
                className="btn btn-secondary btn-sm"
                style={{ width: '100%', borderRadius: '10px', fontSize: '0.72rem', border: '1px solid var(--border-color)', marginTop: 'auto', textAlign: 'center' }}
              >
                View Profile
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* 8. TOP BADGE EARNERS LEADERBOARD                        */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section id="earners-leaderboard" className="container" style={{ marginTop: '5rem' }}>
        <div style={{ marginBottom: '2rem' }}>
          <h2 className="section-heading" style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Crown size={22} className="text-primary" />
            Top Badge Earners Leaderboard
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Ranking of the most prolific creators on BlogVerse by total achievements accumulated.
          </p>
        </div>

        <div className="glass" style={{
          padding: '1.5rem 2rem',
          borderRadius: '24px',
          border: '1px solid var(--border-color)',
          boxShadow: 'var(--shadow-lg)'
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {TOP_BADGE_EARNERS.map((row) => {
              const isFirst = row.rank === 1;
              const isSecond = row.rank === 2;
              const isThird = row.rank === 3;

              let rankLabel = `#${row.rank}`;
              let borderStyle = {};
              if (isFirst) {
                rankLabel = '👑 #1 Leader';
                borderStyle = { border: '1px solid rgba(245, 158, 11, 0.4)', background: 'linear-gradient(to right, rgba(245, 158, 11, 0.05), transparent)' };
              } else if (isSecond) {
                rankLabel = '🥈 #2';
                borderStyle = { border: '1px solid rgba(34, 211, 238, 0.3)', background: 'linear-gradient(to right, rgba(34, 211, 238, 0.03), transparent)' };
              } else if (isThird) {
                rankLabel = '🥉 #3';
                borderStyle = { border: '1px solid rgba(167, 139, 250, 0.25)', background: 'linear-gradient(to right, rgba(167, 139, 250, 0.02), transparent)' };
              }

              return (
                <div
                  key={row.rank}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.85rem 1.25rem',
                    borderRadius: '16px',
                    backgroundColor: 'rgba(0, 0, 0, 0.15)',
                    ...borderStyle
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                    <span style={{ 
                      fontSize: '0.88rem', fontWeight: 800, width: '90px',
                      color: isFirst ? 'var(--warning)' : isSecond ? 'var(--accent-cyan)' : isThird ? 'var(--accent-purple)' : 'var(--text-secondary)'
                    }}>
                      {rankLabel}
                    </span>
                    <img 
                      src={row.avatar} 
                      alt={row.name} 
                      style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }}
                    />
                    <div>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: 800, margin: 0 }}>{row.name}</h4>
                      <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                        Latest earned: <strong style={{ color: 'var(--primary)' }}>{row.latestBadge}</strong>
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '3rem' }}>
                    <div style={{ textAlign: 'center' }}>
                      <span style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--primary)' }}>{row.totalBadges}</span>
                      <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 700 }}>Badges</span>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <span style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--warning)' }}>{row.legendaryCount}</span>
                      <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 700 }}>Legendary</span>
                    </div>
                    
                    <Link
                      to={`/profile/${row.profileSlug}`}
                      className="btn btn-secondary btn-sm"
                      style={{ padding: '0.35rem 0.8rem', fontSize: '0.72rem', borderRadius: '12px' }}
                    >
                      Profile
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* 9. HOW TO EARN BADGES                                   */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section className="container" style={{ marginTop: '5rem' }}>
        <div style={{ marginBottom: '2.5rem', textAlign: 'center' }}>
          <h2 className="section-heading" style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
            <HelpCircle size={22} className="text-primary" />
            How to Earn Badges
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', maxWidth: '480px', margin: '0.25rem auto 0' }}>
            Unlock achievements step-by-step and build a fully verified professional creator profile.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          gap: '1.25rem'
        }} className="steps-responsive-grid">
          {[
            { step: "1", title: "Publish Blogs", desc: "Start by writing and sharing technical guides.", icon: <PenLine size={18} /> },
            { step: "2", title: "Get Engagement", desc: "Gain followers and earn likes/comments.", icon: <Heart size={18} /> },
            { step: "3", title: "Join Challenges", desc: "Participate in weekly writing prompts.", icon: <Trophy size={18} /> },
            { step: "4", title: "Help Others", desc: "Contribute actively in community discussions.", icon: <MessageSquare size={18} /> },
            { step: "5", title: "Stay Consistent", desc: "Post consistently to maintain your streak status.", icon: <Zap size={18} /> }
          ].map((item, idx) => (
            <div 
              key={idx}
              className="glass"
              style={{
                padding: '1.5rem',
                borderRadius: '20px',
                border: '1px solid var(--border-color)',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
                position: 'relative'
              }}
            >
              <div style={{
                position: 'absolute', top: '-12px', left: '50%', transform: 'translateX(-50%)',
                width: '24px', height: '24px', borderRadius: '50%', backgroundColor: 'var(--primary)',
                color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.75rem', fontWeight: 800, border: '2px solid var(--bg-primary)'
              }}>
                {item.step}
              </div>

              <div style={{
                width: '40px', height: '40px', borderRadius: '50%',
                backgroundColor: 'rgba(167, 139, 250, 0.1)', color: 'var(--accent-purple)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0.5rem auto 0'
              }}>
                {item.icon}
              </div>

              <h4 style={{ fontSize: '0.9rem', fontWeight: 800, margin: 0 }}>{item.title}</h4>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.3, margin: 0 }}>
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* 10. BADGE CTA SECTION                                   */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section className="container" style={{ marginTop: '5.5rem' }}>
        <div className="glass" style={{
          padding: '4rem 2rem',
          borderRadius: '28px',
          border: '1px solid rgba(167, 139, 250, 0.35)',
          background: 'linear-gradient(135deg, rgba(167, 139, 250, 0.12) 0%, rgba(34, 211, 238, 0.05) 100%)',
          textAlign: 'center',
          boxShadow: 'var(--shadow-xl)',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <h2 className="section-heading" style={{ fontSize: '2rem', marginBottom: '0.75rem', background: 'linear-gradient(to right, #ffffff, var(--accent-purple))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Start earning your first BlogVerse badge.
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', maxWidth: '580px', margin: '0 auto 2.5rem', lineHeight: 1.6 }}>
            Write your first blog, join a challenge, and build your creator profile.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <Link to="/write" className="btn btn-primary" style={{ gap: '0.5rem', borderRadius: '25px', padding: '0.75rem 1.75rem' }}>
              Write First Blog
            </Link>
            <Link to="/community/challenges" className="btn btn-secondary" style={{ borderRadius: '25px', padding: '0.75rem 1.75rem', border: '1px solid var(--border-color)' }}>
              Join Challenge
            </Link>
            <Link to="/writers" className="btn btn-secondary" style={{ borderRadius: '25px', padding: '0.75rem 1.75rem', border: '1px solid var(--border-color)' }}>
              Explore Writers
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* ASSIGNED USERS MODAL OVERLAY                            */}
      {/* ═══════════════════════════════════════════════════════ */}
      {selectedBadge && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(7, 20, 46, 0.85)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '1.5rem'
        }} onClick={() => setSelectedBadge(null)}>
          <div 
            className="glass"
            style={{
              width: '100%',
              maxWidth: '540px',
              borderRadius: '24px',
              border: `1.5px solid ${selectedBadge.border}`,
              overflow: 'hidden',
              boxShadow: 'var(--shadow-xl)',
              animation: 'fadeIn 0.3s ease-out'
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div style={{ 
              padding: '1.75rem', 
              borderBottom: '1px solid var(--border-color)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              backgroundColor: 'rgba(0, 0, 0, 0.2)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{
                  width: '42px', height: '42px', borderRadius: '50%',
                  backgroundColor: selectedBadge.color, color: selectedBadge.border,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  border: `2px solid ${selectedBadge.border}`
                }}>
                  {renderBadgeIcon(selectedBadge.icon, 22)}
                </div>
                <div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0 }}>{selectedBadge.name}</h3>
                  <span style={{ fontSize: '0.72rem', color: selectedBadge.border, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    {selectedBadge.rarity} • {selectedBadge.category}
                  </span>
                </div>
              </div>

              <button 
                onClick={() => setSelectedBadge(null)}
                style={{
                  backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)',
                  color: '#ffffff', borderRadius: '50%', width: '32px', height: '32px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer'
                }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ padding: '1.75rem', maxHeight: '350px', overflowY: 'auto' }}>
              <div style={{ marginBottom: '1.5rem', backgroundColor: 'var(--bg-tertiary)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                <span style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Requirement
                </span>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '4px 0 0', lineHeight: 1.4 }}>
                  {selectedBadge.requirement}
                </p>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 800, margin: 0 }}>
                  Assigned Users ({selectedBadge.assignedUsersCount})
                </h4>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {selectedBadge.assignedUsers && selectedBadge.assignedUsers.length > 0 ? (
                  selectedBadge.assignedUsers.map((userObj) => (
                    <div 
                      key={userObj.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '0.75rem 1rem',
                        borderRadius: '12px',
                        backgroundColor: 'rgba(0, 0, 0, 0.15)',
                        border: '1px solid var(--border-color)'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <img 
                          src={userObj.avatar} 
                          alt={userObj.name} 
                          style={{ width: '34px', height: '34px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--border-color)' }}
                        />
                        <div>
                          <h5 style={{ fontSize: '0.85rem', fontWeight: 800, margin: 0 }}>{userObj.name}</h5>
                          <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                            {userObj.expertise} Writer • Earned {userObj.earnedAt}
                          </span>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {userObj.relatedBlog && (
                          <button 
                            onClick={() => {
                              setSelectedBadge(null);
                              // slugification fallback
                              navigate(`/blog/why-clean-code-matters-in-real-projects`);
                            }}
                            className="btn btn-secondary btn-sm"
                            style={{ padding: '0.25rem 0.5rem', fontSize: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}
                            title={`Read: ${userObj.relatedBlog}`}
                          >
                            Related Blog
                          </button>
                        )}
                        <Link 
                          to={`/profile/${userObj.profileSlug}`} 
                          onClick={() => setSelectedBadge(null)}
                          className="btn btn-secondary btn-sm"
                          style={{ padding: '0.25rem 0.5rem', fontSize: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}
                        >
                          Profile
                        </Link>
                      </div>
                    </div>
                  ))
                ) : (
                  <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                    No writers have unlocked this badge yet. Be the first!
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Styled Responsive rules */}
      <style>{`
        @media (max-width: 992px) {
          .steps-responsive-grid {
            grid-template-columns: repeat(2, 1fr) !important;
          }
          .steps-responsive-grid > div:last-child {
            grid-column: span 2;
            max-width: 50%;
            margin: 0 auto;
          }
          .filters-responsive-row {
            grid-template-columns: 1fr 1fr !important;
          }
        }
        @media (max-width: 768px) {
          .container {
            padding: 0 1.25rem !important;
          }
          .container > div {
            grid-template-columns: 1fr !important;
            gap: 2rem !important;
          }
          .steps-responsive-grid {
            grid-template-columns: 1fr !important;
          }
          .steps-responsive-grid > div:last-child {
            max-width: 100%;
          }
          .filters-responsive-row {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>

    </div>
  );
}
