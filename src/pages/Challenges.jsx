import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Trophy, Medal, Users, Award, BookOpen, Clock, Zap, Star, Sparkles, 
  ChevronRight, Check, Edit, ExternalLink, ArrowRight, Brain, Code, 
  Target, HelpCircle, Heart, MessageSquare, Eye, Crown, Flame, AlertCircle,
  TrendingUp, Compass, Cpu, GraduationCap, Briefcase, Coffee, ShieldAlert
} from 'lucide-react';
import { INITIAL_CHALLENGES, INITIAL_CHALLENGE_WINNERS } from '../firebase/communityData';
import { useAuth } from '../hooks/useAuth';

export default function Challenges() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Load challenges and winners from localStorage or seed them
  const [challenges, setChallenges] = useState([]);
  const [winners, setWinners] = useState([]);
  const [joinedChallenges, setJoinedChallenges] = useState({});
  const [activeLeaderboardTab, setActiveLeaderboardTab] = useState('topWriters');
  const [filterCategory, setFilterCategory] = useState('All');

  useEffect(() => {
    // Challenges
    const storedChallenges = localStorage.getItem('bv_challenges');
    if (storedChallenges) {
      setChallenges(JSON.parse(storedChallenges));
    } else {
      localStorage.setItem('bv_challenges', JSON.stringify(INITIAL_CHALLENGES));
      setChallenges(INITIAL_CHALLENGES);
    }

    // Winners
    const storedWinners = localStorage.getItem('bv_challenge_winners');
    if (storedWinners) {
      setWinners(JSON.parse(storedWinners));
    } else {
      localStorage.setItem('bv_challenge_winners', JSON.stringify(INITIAL_CHALLENGE_WINNERS));
      setWinners(INITIAL_CHALLENGE_WINNERS);
    }

    // User participation state
    if (user) {
      const storedJoined = localStorage.getItem(`bv_joined_challenges_${user.uid}`);
      if (storedJoined) {
        setJoinedChallenges(JSON.parse(storedJoined));
      }
    }
  }, [user]);

  // Handle Join Challenge
  const handleJoinChallenge = (challengeId) => {
    if (!user) {
      alert("Please sign in to join community challenges!");
      return;
    }

    const updatedJoined = { ...joinedChallenges, [challengeId]: true };
    setJoinedChallenges(updatedJoined);
    localStorage.setItem(`bv_joined_challenges_${user.uid}`, JSON.stringify(updatedJoined));

    // Increment participant count in challenges state & localStorage
    const updatedChallenges = challenges.map(ch => {
      if (ch.id === challengeId) {
        return { ...ch, participants: ch.participants + 1 };
      }
      return ch;
    });
    setChallenges(updatedChallenges);
    localStorage.setItem('bv_challenges', JSON.stringify(updatedChallenges));
  };

  // Categories definition
  const CATEGORIES = [
    { name: 'AI', icon: <Cpu size={16} />, total: 3, active: 2, winners: 2 },
    { name: 'Coding', icon: <Code size={16} />, total: 4, active: 2, winners: 3 },
    { name: 'Career', icon: <Briefcase size={16} />, total: 2, active: 1, winners: 1 },
    { name: 'Education', icon: <GraduationCap size={16} />, total: 2, active: 1, winners: 1 },
    { name: 'Motivation', icon: <Target size={16} />, total: 2, active: 1, winners: 0 },
    { name: 'Health', icon: <Heart size={16} />, total: 1, active: 1, winners: 0 },
    { name: 'Business', icon: <TrendingUp size={16} />, total: 1, active: 1, winners: 0 },
    { name: 'Lifestyle', icon: <Coffee size={16} />, total: 2, active: 0, winners: 1 }
  ];

  // Leaderboard data
  const LEADERBOARD_WRITERS = [
    { rank: 1, name: "Alex Devlin", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80", score: 980, wins: 4, submissions: 12, badges: ["Challenge Winner", "1K Followers Club"] },
    { rank: 2, name: "Sophia Carter", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80", score: 850, wins: 2, submissions: 9, badges: ["Challenge Winner", "Emerging Writer"] },
    { rank: 3, name: "Maya Iyer", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80", score: 720, wins: 2, submissions: 7, badges: ["Challenge Winner"] },
    { rank: 4, name: "Priya Sharma", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80", score: 610, wins: 1, submissions: 6, badges: ["Emerging Writer"] },
    { rank: 5, name: "Rohan Mehta", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80", score: 490, wins: 0, submissions: 8, badges: ["First Blog Published"] }
  ];

  const LEADERBOARD_WINS = [...LEADERBOARD_WRITERS].sort((a, b) => b.wins - a.wins);
  const LEADERBOARD_SUBMISSIONS = [...LEADERBOARD_WRITERS].sort((a, b) => b.submissions - a.submissions);
  const LEADERBOARD_LIKES = [...LEADERBOARD_WRITERS].sort((a, b) => b.score - a.score);

  const getLeaderboardData = () => {
    switch (activeLeaderboardTab) {
      case 'topWriters': return LEADERBOARD_WRITERS;
      case 'mostWins': return LEADERBOARD_WINS;
      case 'mostSubmissions': return LEADERBOARD_SUBMISSIONS;
      case 'mostLiked': return LEADERBOARD_LIKES;
      default: return LEADERBOARD_WRITERS;
    }
  };

  const activeChallenges = challenges.filter(c => c.status === 'active');
  const completedChallenges = challenges.filter(c => c.status === 'completed');
  const featuredChallenge = activeChallenges.find(c => c.id === 'challenge-ai-tool') || activeChallenges[0];

  const filteredActiveChallenges = filterCategory === 'All' 
    ? activeChallenges 
    : activeChallenges.filter(c => c.category.toLowerCase() === filterCategory.toLowerCase());

  return (
    <div style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)', paddingBottom: '6rem' }}>
      
      {/* ═══════════════════════════════════════════════════════ */}
      {/* 1. HERO SECTION                                         */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section style={{
        padding: '5rem 0 4rem',
        background: 'radial-gradient(circle at 50% 10%, rgba(34, 211, 238, 0.12), transparent 60%), radial-gradient(circle at 10% 80%, rgba(139, 92, 246, 0.08), transparent 50%), var(--hero-gradient)',
        borderBottom: '1px solid var(--border-color)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Decorative elements */}
        <div style={{
          position: 'absolute', top: '10%', right: '10%', width: '400px', height: '400px',
          borderRadius: '50%', background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.12), rgba(34, 211, 238, 0.05))',
          filter: 'blur(80px)', pointerEvents: 'none'
        }} />

        <div className="container" style={{
          display: 'grid',
          gridTemplateColumns: '1.2fr 0.8fr',
          gap: '3rem',
          alignItems: 'center'
        }}>
          <div>
            <span className="badge badge-primary" style={{ marginBottom: '1.25rem', letterSpacing: '2px', fontSize: '0.72rem', background: 'rgba(59, 130, 246, 0.15)', border: '1px solid rgba(59, 130, 246, 0.3)' }}>
              <Trophy size={12} style={{ marginRight: '5px', color: 'var(--warning)' }} />
              WEEKLY WRITING CHALLENGES
            </span>
            <h1 className="section-heading" style={{
              fontSize: 'clamp(2.5rem, 5.5vw, 4rem)',
              lineHeight: 1.1,
              letterSpacing: '-1.5px',
              marginBottom: '1rem',
              background: 'linear-gradient(135deg, #ffffff 30%, var(--accent-cyan) 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              Join BlogVerse Writing Challenges
            </h1>
            <p style={{
              color: 'var(--text-secondary)',
              fontSize: 'clamp(1rem, 2.5vw, 1.2rem)',
              lineHeight: 1.6,
              maxWidth: '620px',
              marginBottom: '2.5rem'
            }}>
              Take part in weekly writing prompts, publish meaningful blogs, earn badges, and get recognized by the BlogVerse community.
            </p>

            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <a href="#featured-challenge" className="btn btn-primary" style={{ gap: '0.5rem', borderRadius: '25px', padding: '0.75rem 1.75rem' }}>
                Join Active Challenge
              </a>
              <Link to="/write" className="btn btn-secondary" style={{ gap: '0.5rem', borderRadius: '25px', padding: '0.75rem 1.75rem', border: '1px solid var(--border-color)' }}>
                Start Writing
              </Link>
              <a href="#winners-section" className="btn btn-secondary" style={{ gap: '0.5rem', borderRadius: '25px', padding: '0.75rem 1.75rem', border: '1px solid var(--border-color)' }}>
                View Winners
              </a>
            </div>
          </div>

          {/* Floating Card Design */}
          <div style={{ display: 'flex', justifyContent: 'center', position: 'relative' }}>
            <div className="glass" style={{
              width: '100%',
              maxWidth: '360px',
              padding: '2rem',
              borderRadius: '24px',
              border: '1px solid rgba(245, 158, 11, 0.3)',
              background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.08), rgba(0, 0, 0, 0.3))',
              boxShadow: '0 15px 35px rgba(245, 158, 11, 0.1)',
              animation: 'fadeIn 0.8s ease-out'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <span style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--warning)', textTransform: 'uppercase', letterSpacing: '1px' }}>
                  Latest Winner
                </span>
                <Crown size={24} style={{ color: 'var(--warning)' }} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
                <img 
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80" 
                  alt="Alex Devlin"
                  style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--warning)' }}
                />
                <div>
                  <h4 style={{ fontSize: '1rem', fontWeight: 800, margin: 0 }}>Alex Devlin</h4>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Software Architect</span>
                </div>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.4, margin: '0 0 1.25rem' }}>
                "10 Coding Habits That Separate Beginners from Pros"
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-cyan)' }}>Category: Coding</span>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--warning)' }}>Badge: Challenge Winner</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* 2. CHALLENGE STATS STRIP                                */}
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
            <h3 style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--primary)' }}>30+</h3>
            <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: '0.25rem' }}>
              Challenges Hosted
            </p>
          </div>
          <div style={{ borderLeft: '1px solid var(--border-color)' }}>
            <h3 style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--accent-cyan)' }}>580+</h3>
            <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: '0.25rem' }}>
              Blogs Submitted
            </p>
          </div>
          <div style={{ borderLeft: '1px solid var(--border-color)' }}>
            <h3 style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--warning)' }}>120+</h3>
            <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: '0.25rem' }}>
              Winners Announced
            </p>
          </div>
          <div style={{ borderLeft: '1px solid var(--border-color)' }}>
            <h3 style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--accent-purple)' }}>14</h3>
            <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: '0.25rem' }}>
              Badges Awarded
            </p>
          </div>
          <div style={{ borderLeft: '1px solid var(--border-color)' }}>
            <h3 style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--success)' }}>8</h3>
            <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: '0.25rem' }}>
              Active Categories
            </p>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* 3. FEATURED ACTIVE CHALLENGE                            */}
      {/* ═══════════════════════════════════════════════════════ */}
      {featuredChallenge && (
        <section id="featured-challenge" className="container" style={{ marginTop: '5rem' }}>
          <div style={{ marginBottom: '2rem' }}>
            <h2 className="section-heading" style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Star size={22} className="text-primary" />
              Featured Active Challenge
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              This week's highlighted challenge prompt. Pitch your best writing to get highlighted on our feed.
            </p>
          </div>

          <div className="glass animate-glow" style={{
            padding: '3rem',
            borderRadius: '28px',
            border: '1px solid rgba(59, 130, 246, 0.4)',
            background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.12), rgba(7, 20, 46, 0.8))',
            display: 'grid',
            gridTemplateColumns: '1.3fr 0.7fr',
            gap: '3rem',
            boxShadow: '0 20px 40px rgba(59, 130, 246, 0.15)'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span className="badge badge-primary" style={{ background: 'var(--primary)', color: '#ffffff' }}>
                  FEATURED ACTIVE
                </span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                  Category: {featuredChallenge.category}
                </span>
              </div>

              <div>
                <h3 style={{ fontSize: '2rem', fontWeight: 900, marginBottom: '0.75rem', letterSpacing: '-0.5px' }}>
                  {featuredChallenge.title}
                </h3>
                <p style={{ fontSize: '1.05rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
                  {featuredChallenge.description}
                </p>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '1.5rem',
                backgroundColor: 'rgba(0, 0, 0, 0.2)',
                padding: '1.25rem',
                borderRadius: '16px',
                border: '1px solid var(--border-color)',
                fontSize: '0.82rem'
              }}>
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>Reward Badge:</span>
                  <strong style={{ color: 'var(--warning)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Crown size={14} /> {featuredChallenge.rewardBadge}
                  </strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>Difficulty:</span>
                  <strong style={{ color: 'var(--accent-cyan)' }}>{featuredChallenge.difficulty}</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>Submissions:</span>
                  <strong style={{ color: '#ffffff' }}>{featuredChallenge.submissionsCount} blogs</strong>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                {joinedChallenges[featuredChallenge.id] ? (
                  <div style={{
                    padding: '0.75rem 1.5rem',
                    borderRadius: '25px',
                    backgroundColor: 'var(--success-light)',
                    color: 'var(--success)',
                    fontWeight: 800,
                    fontSize: '0.85rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}>
                    <Check size={16} /> Subscribed to Challenge
                  </div>
                ) : (
                  <button 
                    onClick={() => handleJoinChallenge(featuredChallenge.id)}
                    className="btn btn-primary" 
                    style={{ borderRadius: '25px', padding: '0.75rem 1.75rem', fontWeight: 700 }}
                  >
                    Join Challenge
                  </button>
                )}
                
                <Link 
                  to="/write" 
                  className="btn btn-secondary" 
                  style={{ borderRadius: '25px', padding: '0.75rem 1.75rem', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                >
                  <Edit size={16} /> Write Blog for This Challenge
                </Link>

                <button 
                  onClick={() => alert("Submissions filter page is coming soon!")}
                  className="btn btn-secondary"
                  style={{ borderRadius: '25px', padding: '0.75rem 1.75rem', border: '1px solid var(--border-color)' }}
                >
                  View Submissions
                </button>
              </div>
            </div>

            {/* Featured Challenge Right Panel */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              alignItems: 'center',
              backgroundColor: 'rgba(0, 0, 0, 0.25)',
              padding: '2rem',
              borderRadius: '20px',
              border: '1px solid var(--border-color)',
              textAlign: 'center'
            }}>
              <div>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '0.5rem' }}>
                  TIME REMAINING
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center', color: 'var(--danger)' }}>
                  <Clock size={20} />
                  <strong style={{ fontSize: '1.25rem', fontWeight: 800 }}>This Week</strong>
                </div>
              </div>

              <div style={{ margin: '1.5rem 0' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.75rem' }}>
                  ACTIVE PARTICIPANTS
                </span>
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.5rem' }}>
                  {[
                    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&auto=format&fit=crop&q=80',
                    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&auto=format&fit=crop&q=80',
                    'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&auto=format&fit=crop&q=80',
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=80'
                  ].map((url, idx) => (
                    <img 
                      key={idx}
                      src={url}
                      alt="avatar"
                      style={{ width: '32px', height: '32px', borderRadius: '50%', border: '2px solid var(--bg-secondary)', marginLeft: idx === 0 ? 0 : '-10px', objectFit: 'cover' }}
                    />
                  ))}
                </div>
                <strong style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  {featuredChallenge.participants} creators joined
                </strong>
              </div>

              <div style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                backgroundColor: 'rgba(245, 158, 11, 0.15)',
                border: '2px solid var(--warning)',
                color: 'var(--warning)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 15px rgba(245, 158, 11, 0.2)'
              }}>
                <Award size={32} />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ═══════════════════════════════════════════════════════ */}
      {/* 4. ACTIVE CHALLENGES GRID                               */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section className="container" style={{ marginTop: '5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2rem' }}>
          <div>
            <h2 className="section-heading" style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Zap size={22} className="text-primary" />
              Active Challenges Grid
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Browse and select active prompts. Share your voice to climb the community rankings.
            </p>
          </div>

          {/* Filter Categories Chips */}
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {['All', 'AI', 'Coding', 'Career', 'Education', 'Motivation', 'Health', 'Business'].map(cat => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                style={{
                  padding: '0.4rem 1rem',
                  borderRadius: '15px',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  backgroundColor: filterCategory === cat ? 'var(--primary)' : 'var(--bg-secondary)',
                  color: filterCategory === cat ? '#ffffff' : 'var(--text-secondary)',
                  border: '1px solid var(--border-color)',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '1.5rem'
        }}>
          {filteredActiveChallenges.map(challenge => {
            const isSubscribed = joinedChallenges[challenge.id];

            return (
              <div 
                key={challenge.id}
                className="glass"
                style={{
                  padding: '1.75rem',
                  borderRadius: '20px',
                  border: '1px solid var(--border-color)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1rem',
                  boxShadow: 'var(--shadow-sm)',
                  transition: 'transform 0.25s'
                }}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-5px)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge badge-primary" style={{ fontSize: '0.62rem' }}>{challenge.category}</span>
                  <span style={{ fontSize: '0.72rem', color: 'var(--danger)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                    <Clock size={12} /> {challenge.deadline}
                  </span>
                </div>

                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>{challenge.title}</h3>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.4, marginTop: '8px', marginBottom: 0, height: '56px', overflow: 'hidden' }}>
                    {challenge.description}
                  </p>
                </div>

                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  backgroundColor: 'rgba(0,0,0,0.15)',
                  padding: '0.75rem 1rem',
                  borderRadius: '12px',
                  fontSize: '0.75rem',
                  border: '1px solid var(--border-color)',
                  marginTop: '0.25rem'
                }}>
                  <div>
                    <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.65rem' }}>Reward Badge:</span>
                    <strong style={{ color: 'var(--warning)' }}>{challenge.rewardBadge}</strong>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.65rem' }}>Difficulty:</span>
                    <strong style={{ color: 'var(--accent-cyan)' }}>{challenge.difficulty}</strong>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  <span>Participants: <strong>{challenge.participants}</strong></span>
                  <span>Submissions: <strong>{challenge.submissionsCount} blogs</strong></span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '0.5rem', marginTop: '0.5rem' }}>
                  {isSubscribed ? (
                    <div style={{
                      padding: '0.45rem',
                      borderRadius: '10px',
                      backgroundColor: 'var(--success-light)',
                      color: 'var(--success)',
                      fontWeight: 800,
                      fontSize: '0.72rem',
                      textAlign: 'center',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.25rem'
                    }}>
                      <Check size={12} /> Joined
                    </div>
                  ) : (
                    <button 
                      onClick={() => handleJoinChallenge(challenge.id)}
                      className="btn btn-primary btn-sm"
                      style={{ borderRadius: '10px', fontSize: '0.75rem' }}
                    >
                      Join Challenge
                    </button>
                  )}

                  <Link 
                    to="/write" 
                    className="btn btn-secondary btn-sm" 
                    style={{ borderRadius: '10px', fontSize: '0.75rem', border: '1px solid var(--border-color)', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >
                    Write Now
                  </Link>
                </div>

                <button 
                  onClick={() => alert("Submissions filter page is coming soon!")}
                  className="btn btn-secondary btn-sm"
                  style={{ borderRadius: '10px', fontSize: '0.75rem', width: '100%', border: '1px solid var(--border-color)' }}
                >
                  View Submissions
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* 5. CHALLENGE CATEGORIES                                 */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section className="container" style={{ marginTop: '5rem' }}>
        <div style={{ marginBottom: '2rem' }}>
          <h2 className="section-heading" style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Compass size={22} className="text-primary" />
            Explore Challenge Categories
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Filter and discover challenges based on your specialized areas.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
          gap: '1.25rem'
        }}>
          {CATEGORIES.map((cat, idx) => (
            <div
              key={idx}
              className="glass"
              style={{
                padding: '1.5rem',
                borderRadius: '18px',
                border: '1px solid var(--border-color)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
                transition: 'transform 0.2s',
                cursor: 'pointer'
              }}
              onClick={() => {
                setFilterCategory(cat.name);
                const activeSec = document.getElementById("polls-section"); // scrolling to active challenges
                if (activeSec) activeSec.scrollIntoView({ behavior: 'smooth' });
              }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-3px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{
                  width: '36px', height: '36px', borderRadius: '10px',
                  backgroundColor: 'rgba(59,130,246,0.1)', color: 'var(--primary)',
                  display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center'
                }}>
                  {cat.icon}
                </div>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                  {cat.total} prompts
                </span>
              </div>

              <div>
                <h4 style={{ fontSize: '1rem', fontWeight: 800, margin: 0 }}>{cat.name}</h4>
                <div style={{ display: 'flex', gap: '1rem', fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '8px' }}>
                  <span>Active: <strong>{cat.active}</strong></span>
                  <span>Winners: <strong>{cat.winners}</strong></span>
                </div>
              </div>

              <span style={{ 
                fontSize: '0.75rem', fontWeight: 800, color: 'var(--primary)', 
                display: 'flex', alignItems: 'center', gap: '0.2rem', marginTop: '0.5rem'
              }}>
                Explore Prompts <ArrowRight size={12} />
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* 6. CHALLENGE WINNERS SECTION                            */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section id="winners-section" className="container" style={{ marginTop: '5rem' }}>
        <div style={{ marginBottom: '2.5rem' }}>
          <h2 className="section-heading" style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Crown size={22} style={{ color: 'var(--warning)' }} />
            Challenge Winners
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Meet our creators who dominated past prompts and crafted top-quality featured content.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
          gap: '1.75rem'
        }}>
          {winners.map((winner, idx) => (
            <div 
              key={winner.id}
              className="glass"
              style={{
                borderRadius: '24px',
                border: '1px solid rgba(245, 158, 11, 0.35)',
                boxShadow: '0 10px 25px rgba(245, 158, 11, 0.05)',
                background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.03), rgba(0, 0, 0, 0.35))',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column'
              }}
            >
              {/* Blog Cover Image Preview */}
              <div style={{ position: 'relative', height: '160px' }}>
                <img 
                  src={winner.coverImage} 
                  alt={winner.winningBlogTitle}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <div style={{
                  position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                  background: 'linear-gradient(to top, rgba(11, 16, 32, 0.95), transparent)'
                }} />
                
                <span className="badge" style={{
                  position: 'absolute', top: '1rem', left: '1rem',
                  backgroundColor: 'var(--warning)', color: '#000000', fontWeight: 800, fontSize: '0.65rem'
                }}>
                  Rank #{winner.rank} Winner
                </span>

                <div style={{
                  position: 'absolute', bottom: '0.75rem', left: '1.25rem', right: '1.25rem',
                  display: 'flex', alignItems: 'center', gap: '0.75rem'
                }}>
                  <img 
                    src={winner.winnerAvatar} 
                    alt={winner.winnerName}
                    style={{ width: '38px', height: '38px', borderRadius: '50%', border: '2px solid var(--warning)', objectFit: 'cover' }}
                  />
                  <div>
                    <h4 style={{ fontSize: '0.9rem', fontWeight: 800, margin: 0 }}>{winner.winnerName}</h4>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{winner.writerExpertise}</span>
                  </div>
                </div>
              </div>

              {/* Card Body */}
              <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', flexGrow: 1 }}>
                <div>
                  <span style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Winning Article ({winner.category})
                  </span>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginTop: '4px', marginBottom: 0, lineHeight: 1.4, color: 'var(--text-primary)' }}>
                    {winner.winningBlogTitle}
                  </h3>
                </div>

                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  backgroundColor: 'rgba(0, 0, 0, 0.2)',
                  padding: '0.6rem 0.8rem',
                  borderRadius: '10px',
                  fontSize: '0.72rem',
                  color: 'var(--text-secondary)'
                }}>
                  <span>Likes: <strong>{winner.likes}</strong></span>
                  <span>Views: <strong>{(winner.views / 1000).toFixed(1)}k</strong></span>
                  <span>Comments: <strong>{winner.comments}</strong></span>
                </div>

                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontSize: '0.75rem',
                  color: 'var(--warning)',
                  fontWeight: 700
                }}>
                  <Award size={14} /> Awarded: {winner.badgeWon}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '0.5rem', marginTop: 'auto' }}>
                  <Link 
                    to={`/blog/${winner.winningBlogSlug}`} 
                    className="btn btn-primary btn-sm"
                    style={{ borderRadius: '12px', fontSize: '0.75rem', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >
                    Read Winning Blog
                  </Link>

                  <Link 
                    to={`/profile/${winner.writerSlug}`} 
                    className="btn btn-secondary btn-sm"
                    style={{ borderRadius: '12px', fontSize: '0.75rem', border: '1px solid var(--border-color)', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >
                    View Writer Profile
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* 7. COMPLETED CHALLENGES                                 */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section className="container" style={{ marginTop: '5rem' }}>
        <div style={{ marginBottom: '2rem' }}>
          <h2 className="section-heading" style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Award size={22} className="text-primary" />
            Completed Challenges
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Review past prompts, total entries count, and archives of the final results.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '1.5rem'
        }}>
          {completedChallenges.map(challenge => {
            // Find corresponding winner
            const winnerInfo = winners.find(w => w.challengeId === challenge.id);

            return (
              <div 
                key={challenge.id}
                className="glass"
                style={{
                  padding: '1.5rem',
                  borderRadius: '18px',
                  border: '1px solid var(--border-color)',
                  opacity: 0.85,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.75rem'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge badge-secondary" style={{ fontSize: '0.62rem' }}>{challenge.category}</span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                    {challenge.deadline}
                  </span>
                </div>

                <div>
                  <h4 style={{ fontSize: '1rem', fontWeight: 800, margin: 0 }}>{challenge.title}</h4>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block', marginTop: '2px' }}>
                    Submissions: {challenge.submissionsCount} blogs
                  </span>
                </div>

                {winnerInfo && (
                  <div style={{
                    backgroundColor: 'rgba(245, 158, 11, 0.05)',
                    border: '1px solid rgba(245, 158, 11, 0.15)',
                    padding: '0.6rem 0.8rem',
                    borderRadius: '10px',
                    fontSize: '0.72rem'
                  }}>
                    <span style={{ color: 'var(--text-muted)', display: 'block' }}>Winner:</span>
                    <strong style={{ color: 'var(--warning)' }}>{winnerInfo.winnerName}</strong>
                    <span style={{ display: 'block', color: 'var(--text-secondary)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', marginTop: '2px' }}>
                      "{winnerInfo.winningBlogTitle}"
                    </span>
                  </div>
                )}

                <button 
                  onClick={() => navigate(`/blog/${winnerInfo?.winningBlogSlug || ''}`)}
                  className="btn btn-secondary btn-sm"
                  style={{ width: '100%', borderRadius: '10px', fontSize: '0.75rem', border: '1px solid var(--border-color)', marginTop: 'auto' }}
                >
                  View Results
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* 8. CHALLENGE LEADERBOARD                                */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section className="container" style={{ marginTop: '5rem' }}>
        <div style={{ marginBottom: '2rem' }}>
          <h2 className="section-heading" style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Crown size={22} className="text-primary" />
            Challenge Leaderboard
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            The top creators who have dominated writing prompts and gathered massive community points.
          </p>
        </div>

        {/* Tab Selection Row */}
        <div style={{
          display: 'flex',
          gap: '0.5rem',
          overflowX: 'auto',
          paddingBottom: '0.75rem',
          borderBottom: '1px solid var(--border-color)',
          marginBottom: '2rem'
        }}>
          {[
            { id: 'topWriters', label: 'Top Challenge Writers' },
            { id: 'mostWins', label: 'Most Challenge Wins' },
            { id: 'mostSubmissions', label: 'Most Submissions' },
            { id: 'mostLiked', label: 'Most Liked Challenge Blogs' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveLeaderboardTab(tab.id)}
              style={{
                padding: '0.5rem 1.25rem',
                borderRadius: '10px',
                fontSize: '0.85rem',
                fontWeight: activeLeaderboardTab === tab.id ? 800 : 600,
                backgroundColor: activeLeaderboardTab === tab.id ? 'var(--primary)' : 'var(--bg-tertiary)',
                color: activeLeaderboardTab === tab.id ? '#ffffff' : 'var(--text-secondary)',
                border: '1px solid var(--border-color)',
                cursor: 'pointer',
                transition: 'all 0.2s',
                whiteSpace: 'nowrap'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Leaderboard Table Canvas */}
        <div className="glass" style={{
          padding: '1.5rem 2rem',
          borderRadius: '24px',
          border: '1px solid var(--border-color)',
          boxShadow: 'var(--shadow-lg)'
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {getLeaderboardData().map((row, index) => {
              const isFirst = index === 0;
              const isSecond = index === 1;
              const isThird = index === 2;

              let rankLabel = `#${index + 1}`;
              let borderStyle = {};
              if (isFirst) {
                rankLabel = '👑 #1 Gold';
                borderStyle = { border: '1px solid rgba(245, 158, 11, 0.4)', background: 'linear-gradient(to right, rgba(245, 158, 11, 0.05), transparent)' };
              } else if (isSecond) {
                rankLabel = '🥈 #2 Silver';
                borderStyle = { border: '1px solid rgba(34, 211, 238, 0.3)', background: 'linear-gradient(to right, rgba(34, 211, 238, 0.03), transparent)' };
              } else if (isThird) {
                rankLabel = '🥉 #3 Bronze';
                borderStyle = { border: '1px solid rgba(167, 139, 250, 0.25)', background: 'linear-gradient(to right, rgba(167, 139, 250, 0.02), transparent)' };
              }

              return (
                <div 
                  key={index}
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
                      <div style={{ display: 'flex', gap: '0.4rem', marginTop: '4px', flexWrap: 'wrap' }}>
                        {row.badges.map((b, idx) => (
                          <span 
                            key={idx} 
                            style={{ 
                              fontSize: '0.62rem', fontWeight: 700, padding: '1px 6px', borderRadius: '6px',
                              backgroundColor: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)', border: '1px solid var(--border-color)'
                            }}
                          >
                            {b}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '2.5rem' }}>
                    <div style={{ textAlign: 'center' }}>
                      <span style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--primary)' }}>{row.score} Pts</span>
                      <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 700 }}>Score</span>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <span style={{ fontSize: '0.88rem', fontWeight: 800 }}>{row.wins}</span>
                      <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 700 }}>Wins</span>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <span style={{ fontSize: '0.88rem', fontWeight: 800 }}>{row.submissions}</span>
                      <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 700 }}>Entries</span>
                    </div>
                    
                    <Link
                      to={`/profile/${row.name.toLowerCase().replace(' ', '-')}`}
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
      {/* 9. HOW CHALLENGES WORK                                  */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section className="container" style={{ marginTop: '5rem' }}>
        <div style={{ marginBottom: '2.5rem', textAlign: 'center' }}>
          <h2 className="section-heading" style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
            <HelpCircle size={22} className="text-primary" />
            How Writing Challenges Work
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', maxWidth: '480px', margin: '0.25rem auto 0' }}>
            Participate in 5 simple steps and climb from writing prompts to rewarded creator profiles.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          gap: '1.25rem'
        }} className="steps-responsive-grid">
          {[
            { step: "1", title: "Choose Prompt", desc: "Select from active challenges on this hub.", icon: <Brain size={18} /> },
            { step: "2", title: "Write Blog", desc: "Write a high-quality blog matching the prompt instructions.", icon: <Edit size={18} /> },
            { step: "3", title: "Submit Draft", desc: "Publish your article on BlogVerse referencing the challenge tag.", icon: <ExternalLink size={18} /> },
            { step: "4", title: "Get Engagement", desc: "Share with readers to collect likes, bookmarks, and comments.", icon: <Heart size={18} /> },
            { step: "5", title: "Win Badges", desc: "Earn exclusive writer badges and points rewards.", icon: <Trophy size={18} /> }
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
                backgroundColor: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary)',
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
      {/* 10. CHALLENGE CTA SECTION                               */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section className="container" style={{ marginTop: '5.5rem' }}>
        <div className="glass" style={{
          padding: '4rem 2rem',
          borderRadius: '28px',
          border: '1px solid rgba(34, 211, 238, 0.35)',
          background: 'linear-gradient(135deg, rgba(34, 211, 238, 0.1) 0%, rgba(139, 92, 246, 0.05) 100%)',
          textAlign: 'center',
          boxShadow: 'var(--shadow-xl)',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div style={{
            position: 'absolute', top: '-20%', left: '-10%', width: '200px', height: '200px',
            borderRadius: '50%', background: 'rgba(34, 211, 238, 0.15)', filter: 'blur(50px)', pointerEvents: 'none'
          }} />

          <h2 className="section-heading" style={{ fontSize: '2rem', marginBottom: '0.75rem', background: 'linear-gradient(to right, #ffffff, var(--accent-cyan))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Ready to join the next challenge?
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', maxWidth: '580px', margin: '0 auto 2.5rem', lineHeight: 1.6 }}>
            Pick a prompt, write your blog, and earn recognition in the BlogVerse community.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <Link to="/write" className="btn btn-primary" style={{ gap: '0.5rem', borderRadius: '25px', padding: '0.75rem 1.75rem' }}>
              Start Writing
            </Link>
            <a href="#featured-challenge" className="btn btn-secondary" style={{ borderRadius: '25px', padding: '0.75rem 1.75rem', border: '1px solid var(--border-color)' }}>
              Explore Active Challenges
            </a>
            <a href="#winners-section" className="btn btn-secondary" style={{ borderRadius: '25px', padding: '0.75rem 1.75rem', border: '1px solid var(--border-color)' }}>
              View Winners
            </a>
          </div>
        </div>
      </section>

      {/* Responsive adjustments overrides */}
      <style>{`
        @media (max-width: 992px) {
          .steps-responsive-grid {
            grid-template-columns: repeat(2, 1fr) !important;
            gap: 1.5rem !important;
          }
          .steps-responsive-grid > div:last-child {
            grid-column: span 2;
            max-width: 50%;
            margin: 0 auto;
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
        }
      `}</style>

    </div>
  );
}
