import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Users, MessageSquare, PlusCircle, Check, Briefcase, GraduationCap, 
  Target, Cpu, Code, Compass, Coffee, TrendingUp, Flame, Star, Award, 
  Search, X, Edit, Heart, Eye, ArrowRight, Crown, Globe, BookOpen, 
  UserPlus, UserMinus, ChevronRight, HelpCircle, Trophy
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { 
  INITIAL_GROUPS, 
  INITIAL_GROUP_DISCUSSIONS, 
  INITIAL_GROUP_BLOGS 
} from '../firebase/communityData';

export default function Groups() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Core database states loading from localStorage
  const [groups, setGroups] = useState([]);
  const [discussions, setDiscussions] = useState([]);
  const [groupBlogs, setGroupBlogs] = useState([]);
  
  // User interactions states
  const [joinedGroups, setJoinedGroups] = useState({});
  const [followedWriters, setFollowedWriters] = useState({});

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortBy, setSortBy] = useState('Most Members');

  // Widget tab states
  const [activeWriterTab, setActiveWriterTab] = useState('AI Writers Circle');
  const [activeLeaderboardTab, setActiveLeaderboardTab] = useState('topGroups');

  // Load datasets on mount
  useEffect(() => {
    // 1. Groups
    const storedGroups = localStorage.getItem('bv_groups');
    if (storedGroups) {
      setGroups(JSON.parse(storedGroups));
    } else {
      localStorage.setItem('bv_groups', JSON.stringify(INITIAL_GROUPS));
      setGroups(INITIAL_GROUPS);
    }

    // 2. Discussions
    const storedDisc = localStorage.getItem('bv_group_discussions');
    if (storedDisc) {
      setDiscussions(JSON.parse(storedDisc));
    } else {
      localStorage.setItem('bv_group_discussions', JSON.stringify(INITIAL_GROUP_DISCUSSIONS));
      setDiscussions(INITIAL_GROUP_DISCUSSIONS);
    }

    // 3. Blogs
    const storedBlogs = localStorage.getItem('bv_group_blogs');
    if (storedBlogs) {
      setGroupBlogs(JSON.parse(storedBlogs));
    } else {
      localStorage.setItem('bv_group_blogs', JSON.stringify(INITIAL_GROUP_BLOGS));
      setGroupBlogs(INITIAL_GROUP_BLOGS);
    }

    // 4. Joined groups
    if (user) {
      const storedJoined = localStorage.getItem(`bv_joined_groups_${user.uid}`);
      if (storedJoined) {
        setJoinedGroups(JSON.parse(storedJoined));
      }

      const storedFollows = localStorage.getItem(`bv_followed_writers_${user.uid}`);
      if (storedFollows) {
        setFollowedWriters(JSON.parse(storedFollows));
      }
    }
  }, [user]);

  // Handle Join Circle toggle
  const handleJoinToggle = (groupId) => {
    if (!user) {
      alert("Please sign in to join community circles!");
      return;
    }

    const isMember = joinedGroups[groupId];
    const updatedJoined = { ...joinedGroups, [groupId]: !isMember };
    setJoinedGroups(updatedJoined);
    localStorage.setItem(`bv_joined_groups_${user.uid}`, JSON.stringify(updatedJoined));

    // Update group members count and members list
    const updatedGroups = groups.map(g => {
      if (g.id === groupId) {
        let membersCount = g.membersCount;
        let membersList = g.members || [];
        if (isMember) {
          // Leave
          membersCount = Math.max(0, membersCount - 1);
          membersList = membersList.filter(m => m.id !== user.uid);
        } else {
          // Join
          membersCount += 1;
          membersList = [
            ...membersList,
            {
              id: user.uid,
              name: user.name,
              avatar: user.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
              expertise: 'Creator',
              role: 'Member',
              blogs: 0,
              likes: 0,
              slug: user.name.toLowerCase().replace(' ', '-')
            }
          ];
        }
        return { ...g, membersCount, members: membersList };
      }
      return g;
    });

    setGroups(updatedGroups);
    localStorage.setItem('bv_groups', JSON.stringify(updatedGroups));
  };

  // Handle Follow Writer toggle
  const handleFollowToggle = (writerId) => {
    if (!user) {
      alert("Please sign in to follow writers.");
      return;
    }
    const isFollowing = followedWriters[writerId];
    const updatedFollows = { ...followedWriters, [writerId]: !isFollowing };
    setFollowedWriters(updatedFollows);
    localStorage.setItem(`bv_followed_writers_${user.uid}`, JSON.stringify(updatedFollows));
  };

  // Group Icon Render Helper
  const renderGroupIcon = (iconName, size = 20) => {
    switch (iconName) {
      case 'Cpu': return <Cpu size={size} />;
      case 'Code': return <Code size={size} />;
      case 'Briefcase': return <Briefcase size={size} />;
      case 'Target': return <Target size={size} />;
      case 'GraduationCap': return <GraduationCap size={size} />;
      case 'TrendingUp': return <TrendingUp size={size} />;
      case 'Coffee': return <Coffee size={size} />;
      case 'Compass': return <Compass size={size} />;
      default: return <Globe size={size} />;
    }
  };

  // Filter & Search processing
  const filteredGroups = groups.filter(g => {
    const matchesSearch = 
      g.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.category.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = categoryFilter === 'All' || g.category === categoryFilter;
    
    return matchesSearch && matchesCategory;
  });

  // Sorting logic
  const sortedGroups = [...filteredGroups].sort((a, b) => {
    if (sortBy === 'Most Members') return b.membersCount - a.membersCount;
    if (sortBy === 'Most Active') return b.weeklyPosts - a.weeklyPosts;
    if (sortBy === 'Most Discussions') return b.activeDiscussions - a.activeDiscussions;
    if (sortBy === 'Newest Groups') return b.id.localeCompare(a.id); // Simple mock
    if (sortBy === 'A-Z') return a.name.localeCompare(b.name);
    return 0;
  });

  const clearFilters = () => {
    setSearchQuery('');
    setCategoryFilter('All');
    setSortBy('Most Members');
  };

  const isFiltersActive = searchQuery !== '' || categoryFilter !== 'All' || sortBy !== 'Most Members';

  // Group categories list
  const CATEGORY_CHIPS = ['All', 'AI', 'Coding', 'Career', 'Education', 'Motivation', 'Business', 'Lifestyle', 'Travel'];

  // Top Writers inside groups
  const currentTabGroup = groups.find(g => g.name === activeWriterTab) || groups[0];

  // Leaderboards data processing
  const leaderboardGroups = [...groups].sort((a, b) => b.membersCount - a.membersCount);
  const leaderboardActiveGroups = [...groups].sort((a, b) => b.weeklyPosts - a.weeklyPosts);
  const leaderboardGrowingGroups = [...groups].sort((a, b) => b.growth - a.growth);

  // Flat list of writers inside groups for leaderboard
  const allGroupWriters = groups.reduce((acc, g) => {
    if (g.members) {
      g.members.forEach(m => {
        if (!acc.some(w => w.id === m.id)) {
          acc.push({ ...m, mainGroup: g.name });
        }
      });
    }
    return acc;
  }, []).sort((a, b) => b.likes - a.likes);

  // Most discussed topics
  const discussedTopics = groups.map(g => ({
    topic: g.trendingTopic,
    groupName: g.name,
    discussionsCount: g.activeDiscussions,
    slug: g.slug
  })).sort((a, b) => b.discussionsCount - a.discussionsCount);

  // New writers from groups
  const NEW_WRITERS = [
    { name: "Neha Kapoor", expertise: "UI Development", joinedGroup: "Coding Learners Club", bio: "Frontend developer specialized in React 19, CSS modules, and micro-interactions.", followers: 184, blogs: 4, avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80", slug: "neha-kapoor", writerId: "writer-neha" },
    { name: "Karan Malhotra", expertise: "Career Consulting", joinedGroup: "Career Growth Club", bio: "HR specialist and tech resume consultant helping developers land remote roles.", followers: 215, blogs: 6, avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80", slug: "karan-malhotra", writerId: "writer-karan" },
    { name: "Riya Sen", expertise: "Mindset & Wellness", joinedGroup: "Motivation Writers Circle", bio: "Writers consistency coach sharing digital minimalist habits and morning routines.", followers: 142, blogs: 3, avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&auto=format&fit=crop&q=80", slug: "riya-sen", writerId: "writer-riya" },
    { name: "Aman Verma", expertise: "EdTech Strategy", joinedGroup: "Student Bloggers Hub", bio: "Computer science student writing visual study guides and compiler tutorials.", followers: 120, blogs: 3, avatar: "https://images.unsplash.com/photo-1500048993953-d23a436266cf?w=150&auto=format&fit=crop&q=80", slug: "aman-verma", writerId: "writer-aman" },
    { name: "Arjun Kapoor", expertise: "SaaS Marketing", joinedGroup: "Startup & Business Voices", bio: "Growth marketer sharing case-studies on bootstrapping MVPs and organic SEO hacks.", followers: 98, blogs: 2, avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80", slug: "arjun-kapoor", writerId: "writer-arjun" },
    { name: "Kabir Khan", expertise: "Travel Journalism", joinedGroup: "Travel Storytellers", bio: "Digital nomad traveling Southeast Asia and writing stories about cultural exchanges.", followers: 164, blogs: 5, avatar: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&auto=format&fit=crop&q=80", slug: "kabir-khan", writerId: "writer-kabir" },
    { name: "Sora Sato", expertise: "Digital Nomad Life", joinedGroup: "Travel Storytellers", bio: "Photographer documenting digital nomad hotspots and co-working reviews in Tokyo.", followers: 110, blogs: 4, avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80", slug: "sora-sato", writerId: "writer-sora" },
    { name: "Julian Morn", expertise: "Minimalist Living", joinedGroup: "Lifestyle & Wellness Creators", bio: "Interior architect writing on mindfulness, ergonomics, and smart home office structures.", followers: 154, blogs: 4, avatar: "https://images.unsplash.com/photo-1489980508314-941910ded1f4?w=150&auto=format&fit=crop&q=80", slug: "julian-morn", writerId: "writer-julian" }
  ];

  return (
    <div style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)', paddingBottom: '6rem' }}>
      
      {/* ═══════════════════════════════════════════════════════ */}
      {/* 1. HERO SECTION                                         */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section style={{
        padding: '5rem 0 4.5rem',
        background: 'radial-gradient(circle at 50% 10%, rgba(59, 130, 246, 0.12), transparent 60%), radial-gradient(circle at 90% 70%, rgba(34, 211, 238, 0.08), transparent 50%), var(--hero-gradient)',
        borderBottom: '1px solid var(--border-color)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute', top: '10%', right: '15%', width: '380px', height: '380px',
          borderRadius: '50%', background: 'linear-gradient(135deg, rgba(34, 211, 238, 0.12), rgba(167, 139, 250, 0.05))',
          filter: 'blur(80px)', pointerEvents: 'none'
        }} />

        <div className="container" style={{
          display: 'grid',
          gridTemplateColumns: '1.25fr 0.75fr',
          gap: '3rem',
          alignItems: 'center'
        }}>
          <div>
            <span className="badge badge-primary" style={{ marginBottom: '1.25rem', letterSpacing: '2px', fontSize: '0.72rem', background: 'rgba(59, 130, 246, 0.15)', border: '1px solid rgba(59, 130, 246, 0.3)' }}>
              <Users size={12} style={{ marginRight: '5px', color: 'var(--accent-cyan)' }} />
              CREATOR COMMUNITY GROUPS
            </span>
            <h1 className="section-heading" style={{
              fontSize: 'clamp(2.5rem, 5.5vw, 4rem)',
              lineHeight: 1.1,
              letterSpacing: '-1.5px',
              marginBottom: '1rem',
              background: 'linear-gradient(135deg, #ffffff 40%, var(--accent-cyan) 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              Join BlogVerse Community Groups
            </h1>
            <p style={{
              color: 'var(--text-secondary)',
              fontSize: 'clamp(1rem, 2.5vw, 1.25rem)',
              lineHeight: 1.6,
              maxWidth: '650px',
              marginBottom: '2.5rem'
            }}>
              Find your writing circle, connect with creators, explore topic-based discussions, and grow with people who share your interests.
            </p>

            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <a href="#all-groups-section" className="btn btn-primary" style={{ gap: '0.5rem', borderRadius: '25px', padding: '0.75rem 1.75rem' }}>
                Explore Groups
              </a>
              <a href="#all-groups-section" className="btn btn-secondary" style={{ gap: '0.5rem', borderRadius: '25px', padding: '0.75rem 1.75rem', border: '1px solid var(--border-color)' }}>
                Join a Group
              </a>
              <Link to="/write" className="btn btn-secondary" style={{ gap: '0.5rem', borderRadius: '25px', padding: '0.75rem 1.75rem', border: '1px solid var(--border-color)' }}>
                Start Writing
              </Link>
            </div>
          </div>

          {/* Floating Group Card visual */}
          <div style={{ display: 'flex', justifyContent: 'center', position: 'relative' }}>
            <div className="glass" style={{
              width: '100%',
              maxWidth: '340px',
              padding: '2rem',
              borderRadius: '24px',
              border: '1px solid rgba(34, 211, 238, 0.3)',
              background: 'linear-gradient(135deg, rgba(34, 211, 238, 0.08), rgba(0, 0, 0, 0.4))',
              boxShadow: '0 20px 40px rgba(34, 211, 238, 0.1)',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.25rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge badge-primary" style={{ background: 'rgba(34, 211, 238, 0.15)', color: 'var(--accent-cyan)', border: '1px solid rgba(34, 211, 238, 0.2)' }}>
                  Coding
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>58 posts/wk</span>
              </div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Code size={20} className="text-primary" /> Coding Learners Club
              </h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.4, margin: 0 }}>
                A space for coding tutorials, clean code, JavaScript, React, GitHub, and developer growth.
              </p>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '1rem', marginTop: '0.5rem' }}>
                <div style={{ display: 'flex' }}>
                  {[
                    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&auto=format&fit=crop&q=80',
                    'https://images.unsplash.com/photo-1500048993953-d23a436266cf?w=80&auto=format&fit=crop&q=80',
                    'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=80&auto=format&fit=crop&q=80'
                  ].map((url, idx) => (
                    <img 
                      key={idx}
                      src={url}
                      alt="avatar"
                      style={{ width: '24px', height: '24px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--bg-secondary)', marginLeft: idx === 0 ? 0 : '-8px' }}
                    />
                  ))}
                </div>
                <span style={{ fontSize: '0.75rem', fontWeight: 750, color: 'var(--accent-cyan)' }}>245 Members joined</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* 2. GROUPS STATS STRIP                                   */}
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
            <h3 style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--primary)' }}>{groups.length}+</h3>
            <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: '0.25rem' }}>
              Active Groups
            </p>
          </div>
          <div style={{ borderLeft: '1px solid var(--border-color)' }}>
            <h3 style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--accent-cyan)' }}>640+</h3>
            <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: '0.25rem' }}>
              Group Members
            </p>
          </div>
          <div style={{ borderLeft: '1px solid var(--border-color)' }}>
            <h3 style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--warning)' }}>120+</h3>
            <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: '0.25rem' }}>
              Group Blogs
            </p>
          </div>
          <div style={{ borderLeft: '1px solid var(--border-color)' }}>
            <h3 style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--accent-purple)' }}>48+</h3>
            <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: '0.25rem' }}>
              Active Discussions
            </p>
          </div>
          <div style={{ borderLeft: '1px solid var(--border-color)' }}>
            <h3 style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--success)' }}>30+</h3>
            <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: '0.25rem' }}>
              Weekly Posts
            </p>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* 3. FEATURED GROUPS                                      */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section className="container" style={{ marginTop: '5rem' }}>
        <div style={{ marginBottom: '2.5rem' }}>
          <h2 className="section-heading" style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Trophy size={22} className="text-primary" />
            Featured Groups
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            The most active circles with highest weekly posting activity and large creator engagement.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
          gap: '1.75rem'
        }}>
          {groups.slice(0, 3).map(group => {
            const isJoined = joinedGroups[group.id];
            
            return (
              <div 
                key={group.id}
                className="glass"
                style={{
                  borderRadius: '24px',
                  border: '1px solid var(--border-color)',
                  boxShadow: `0 10px 30px ${group.glow || 'rgba(0,0,0,0.1)'}`,
                  background: group.coverGradient || 'var(--bg-secondary)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1.25rem',
                  padding: '2rem',
                  transition: 'transform 0.28s ease',
                  position: 'relative'
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-5px)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{
                    width: '42px', height: '42px', borderRadius: '12px',
                    backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    {renderGroupIcon(group.icon, 20)}
                  </div>
                  <span className="badge badge-primary" style={{ fontSize: '0.62rem' }}>{group.category}</span>
                </div>

                <div>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0 }}>{group.name}</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginTop: '8px', marginBottom: 0, height: '48px', overflow: 'hidden' }}>
                    {group.description}
                  </p>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '1rem',
                  backgroundColor: 'rgba(0, 0, 0, 0.25)',
                  padding: '0.85rem 1rem',
                  borderRadius: '14px',
                  fontSize: '0.72rem',
                  textAlign: 'center',
                  border: '1px solid var(--border-color)'
                }}>
                  <div>
                    <span style={{ color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>Members:</span>
                    <strong>{group.membersCount}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>Active:</span>
                    <strong>{group.activeDiscussions}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>Posts/Wk:</span>
                    <strong>{group.weeklyPosts}</strong>
                  </div>
                </div>

                {/* Member avatars pile */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '1rem', marginTop: '0.5rem' }}>
                  <div style={{ display: 'flex' }}>
                    {(group.members || []).slice(0, 4).map((m, idx) => (
                      <img 
                        key={idx}
                        src={m.avatar} 
                        alt={m.name}
                        title={m.name}
                        style={{ width: '26px', height: '26px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--bg-secondary)', marginLeft: idx === 0 ? 0 : '-8px' }}
                      />
                    ))}
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {isJoined ? (
                      <button 
                        onClick={() => handleJoinToggle(group.id)}
                        className="btn btn-secondary btn-sm"
                        style={{ borderRadius: '12px', fontSize: '0.75rem', gap: '0.25rem', padding: '0.35rem 0.8rem', display: 'flex', alignItems: 'center' }}
                      >
                        <Check size={12} className="text-success" /> Joined
                      </button>
                    ) : (
                      <button 
                        onClick={() => handleJoinToggle(group.id)}
                        className="btn btn-primary btn-sm"
                        style={{ borderRadius: '12px', fontSize: '0.75rem', padding: '0.35rem 0.8rem' }}
                      >
                        Join Group
                      </button>
                    )}

                    <Link 
                      to={`/community/groups/${group.slug}`} 
                      className="btn btn-secondary btn-sm"
                      style={{ borderRadius: '12px', fontSize: '0.75rem', border: '1px solid var(--border-color)', padding: '0.35rem 0.8rem' }}
                    >
                      View Group
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* 5. FILTER & SEARCH PANEL                                */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section id="all-groups-section" className="container" style={{ marginTop: '5rem' }}>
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
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0 }}>Discover Community Groups</h3>
            {isFiltersActive && (
              <button 
                onClick={clearFilters}
                className="btn btn-secondary btn-sm"
                style={{ fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem', borderRadius: '10px', padding: '0.3rem 0.8rem', border: '1px solid var(--border-color)' }}
              >
                <X size={12} /> Clear Filters
              </button>
            )}
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: '1.5fr 1fr',
            gap: '1.25rem'
          }} className="filters-responsive-row">
            {/* Search Input */}
            <div style={{ position: 'relative' }}>
              <Search size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="text"
                placeholder="Search groups by name, category, topic, or writer..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.65rem 1rem 0.65rem 2.5rem',
                  borderRadius: '12px',
                  backgroundColor: 'rgba(0,0,0,0.25)',
                  border: '1px solid var(--border-color)',
                  color: '#ffffff',
                  fontSize: '0.82rem'
                }}
              />
            </div>

            {/* Sort Options Dropdown */}
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              style={{
                padding: '0.65rem 1rem',
                borderRadius: '12px',
                backgroundColor: 'rgba(0,0,0,0.25)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-secondary)',
                fontSize: '0.82rem',
                cursor: 'pointer'
              }}
            >
              <option value="Most Members">Sort by: Most Members</option>
              <option value="Most Active">Sort by: Most Active (Weekly posts)</option>
              <option value="Most Discussions">Sort by: Most Discussions</option>
              <option value="Newest Groups">Sort by: Newest Groups</option>
              <option value="A-Z">Sort by: Alphabetical A-Z</option>
            </select>
          </div>

          {/* Category Chips Bar */}
          <div style={{
            display: 'flex',
            gap: '0.5rem',
            overflowX: 'auto',
            paddingBottom: '0.5rem'
          }} className="stories-scrollbar-hidden">
            {CATEGORY_CHIPS.map(cat => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                style={{
                  padding: '0.45rem 1rem',
                  borderRadius: '15px',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  backgroundColor: categoryFilter === cat ? 'var(--primary)' : 'rgba(0, 0, 0, 0.25)',
                  color: categoryFilter === cat ? '#ffffff' : 'var(--text-secondary)',
                  border: '1px solid var(--border-color)',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  whiteSpace: 'nowrap'
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════ */}
        {/* 4. ALL GROUPS GRID                                      */}
        {/* ═══════════════════════════════════════════════════════ */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
          gap: '1.5rem'
        }}>
          {sortedGroups.map(group => {
            const isJoined = joinedGroups[group.id];

            return (
              <div 
                key={group.id}
                className="glass"
                style={{
                  padding: '1.5rem',
                  borderRadius: '20px',
                  border: '1px solid var(--border-color)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1rem',
                  boxShadow: 'var(--shadow-sm)',
                  transition: 'transform 0.2s'
                }}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-3px)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{
                    width: '36px', height: '36px', borderRadius: '10px',
                    backgroundColor: 'rgba(59,130,246,0.1)', color: 'var(--primary)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    {renderGroupIcon(group.icon, 18)}
                  </div>
                  <span className="badge badge-secondary" style={{ fontSize: '0.62rem' }}>{group.category}</span>
                </div>

                <div>
                  <h4 style={{ fontSize: '1.05rem', fontWeight: 800, margin: 0 }}>{group.name}</h4>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.4, marginTop: '6px', marginBottom: 0, height: '40px', overflow: 'hidden' }}>
                    {group.description}
                  </p>
                </div>

                {/* Overlapping member avatars stack */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  <div style={{ display: 'flex' }}>
                    {(group.members || []).slice(0, 3).map((m, idx) => (
                      <img 
                        key={idx}
                        src={m.avatar} 
                        alt={m.name}
                        title={m.name}
                        style={{ width: '20px', height: '20px', borderRadius: '50%', objectFit: 'cover', border: '1.5px solid var(--bg-secondary)', marginLeft: idx === 0 ? 0 : '-6px' }}
                      />
                    ))}
                  </div>
                  <span>{group.membersCount} members</span>
                </div>

                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.7rem',
                  color: 'var(--text-secondary)',
                  borderTop: '1px solid var(--border-color)',
                  paddingTop: '0.75rem',
                  marginTop: 'auto'
                }}>
                  <span>Discussions: <strong>{group.activeDiscussions}</strong></span>
                  <span>Weekly posts: <strong>{group.weeklyPosts}</strong></span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '0.5rem' }}>
                  {isJoined ? (
                    <button 
                      onClick={() => handleJoinToggle(group.id)}
                      className="btn btn-secondary btn-sm"
                      style={{ borderRadius: '10px', fontSize: '0.75rem', display: 'flex', alignItems: 'center', justifySelf: 'center', gap: '0.2rem', padding: '0.4rem 0' }}
                    >
                      <Check size={12} className="text-success" /> Joined
                    </button>
                  ) : (
                    <button 
                      onClick={() => handleJoinToggle(group.id)}
                      className="btn btn-primary btn-sm"
                      style={{ borderRadius: '10px', fontSize: '0.75rem', padding: '0.4rem 0' }}
                    >
                      Join Group
                    </button>
                  )}

                  <Link 
                    to={`/community/groups/${group.slug}`} 
                    className="btn btn-secondary btn-sm"
                    style={{ borderRadius: '10px', fontSize: '0.75rem', border: '1px solid var(--border-color)', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >
                    View Group
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* 6. TRENDING GROUPS                                      */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section className="container" style={{ marginTop: '5rem' }}>
        <div style={{ marginBottom: '2.5rem' }}>
          <h2 className="section-heading" style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Flame size={22} className="text-primary" />
            Trending Groups
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            The fastest growing communities this week, ranking by total members growth score.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '1.5rem'
        }}>
          {groups.slice(0, 4).map((g, index) => (
            <div
              key={g.id}
              className="glass"
              style={{
                padding: '1.5rem',
                borderRadius: '18px',
                border: '1px solid var(--border-color)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
                position: 'relative'
              }}
            >
              <div style={{
                position: 'absolute', top: '1rem', right: '1rem',
                fontSize: '1.5rem', fontWeight: 900, color: 'rgba(255,255,255,0.03)', pointerEvents: 'none'
              }}>
                #{index + 1}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge badge-primary" style={{ background: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning)', border: '1px solid rgba(245, 158, 11, 0.15)' }}>
                  {g.growth}% Growth
                </span>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 700 }}>
                  Rank #{index + 1}
                </span>
              </div>

              <div>
                <h4 style={{ fontSize: '1rem', fontWeight: 800, margin: 0 }}>{g.name}</h4>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block', marginTop: '4px' }}>
                  Trending topic: <strong style={{ color: 'var(--primary)' }}>{g.trendingTopic}</strong>
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
                <span>Weekly posts: {g.weeklyPosts}</span>
                {joinedGroups[g.id] ? (
                  <span style={{ color: 'var(--success)', fontWeight: 700 }}>Joined</span>
                ) : (
                  <button 
                    onClick={() => handleJoinToggle(g.id)}
                    style={{ background: 'none', border: 'none', padding: 0, color: 'var(--primary)', fontSize: '0.75rem', fontWeight: 800, cursor: 'pointer' }}
                  >
                    Join circle
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* 7. GROUP-WISE TOP WRITERS                               */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section className="container" style={{ marginTop: '5rem' }}>
        <div style={{ marginBottom: '2rem' }}>
          <h2 className="section-heading" style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Crown size={22} style={{ color: 'var(--warning)' }} />
            Top Writers by Group
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Discover top-performing creators inside our subject circles.
          </p>
        </div>

        {/* Group Tab Bar */}
        <div style={{
          display: 'flex',
          gap: '0.5rem',
          overflowX: 'auto',
          paddingBottom: '0.5rem',
          borderBottom: '1px solid var(--border-color)',
          marginBottom: '2rem'
        }} className="stories-scrollbar-hidden">
          {groups.slice(0, 5).map(g => (
            <button
              key={g.id}
              onClick={() => setActiveWriterTab(g.name)}
              style={{
                padding: '0.5rem 1.25rem',
                borderRadius: '10px',
                fontSize: '0.85rem',
                fontWeight: activeWriterTab === g.name ? 800 : 600,
                backgroundColor: activeWriterTab === g.name ? 'var(--primary)' : 'var(--bg-tertiary)',
                color: activeWriterTab === g.name ? '#ffffff' : 'var(--text-secondary)',
                border: '1px solid var(--border-color)',
                cursor: 'pointer',
                transition: 'all 0.2s',
                whiteSpace: 'nowrap'
              }}
            >
              {g.name}
            </button>
          ))}
        </div>

        {/* Writers List canvas */}
        <div className="glass" style={{
          padding: '1.5rem 2rem',
          borderRadius: '24px',
          border: '1px solid var(--border-color)',
          boxShadow: 'var(--shadow-lg)'
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {currentTabGroup && (currentTabGroup.members || []).map((writer, index) => {
              const isFollowing = followedWriters[writer.id];
              const isFirst = index === 0;
              const isSecond = index === 1;
              const isThird = index === 2;

              let rankLabel = `#${index + 1}`;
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
                  key={writer.id}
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
                      src={writer.avatar} 
                      alt={writer.name}
                      style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }}
                    />
                    <div>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: 800, margin: 0 }}>{writer.name}</h4>
                      <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                        Role: <strong>{writer.role}</strong> • Expertise: {writer.expertise}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '2.5rem' }}>
                    <div style={{ textAlign: 'center' }}>
                      <span style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--primary)' }}>{writer.likes}</span>
                      <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 700 }}>Likes</span>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <span style={{ fontSize: '0.88rem', fontWeight: 800 }}>{writer.blogs}</span>
                      <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 700 }}>Blogs</span>
                    </div>
                    
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        onClick={() => handleFollowToggle(writer.id)}
                        className={isFollowing ? 'btn btn-secondary btn-sm' : 'btn btn-primary btn-sm'}
                        style={{ padding: '0.35rem 0.8rem', fontSize: '0.72rem', borderRadius: '12px' }}
                      >
                        {isFollowing ? 'Following' : 'Follow'}
                      </button>
                      
                      <Link
                        to={`/profile/${writer.slug}`}
                        className="btn btn-secondary btn-sm"
                        style={{ padding: '0.35rem 0.8rem', fontSize: '0.72rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}
                      >
                        Profile
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* 8. LATEST BLOGS FROM GROUPS                             */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section className="container" style={{ marginTop: '5rem' }}>
        <div style={{ marginBottom: '2.5rem' }}>
          <h2 className="section-heading" style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <BookOpen size={22} className="text-primary" />
            Latest Blogs From Groups
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            The newest articles published directly by community group members.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '1.5rem'
        }}>
          {groupBlogs.map(blog => (
            <div
              key={blog.id}
              className="glass"
              style={{
                borderRadius: '20px',
                border: '1px solid var(--border-color)',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column'
              }}
            >
              <div style={{ position: 'relative', height: '150px' }}>
                <img 
                  src={blog.coverImage} 
                  alt={blog.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <div style={{
                  position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                  background: 'linear-gradient(to top, rgba(11, 16, 32, 0.9), transparent)'
                }} />
                
                <span className="badge badge-primary" style={{ position: 'absolute', top: '1rem', left: '1rem', fontSize: '0.62rem' }}>
                  {blog.groupName}
                </span>
              </div>

              <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.85rem', flexGrow: 1 }}>
                <div>
                  <span style={{ fontSize: '0.68rem', color: 'var(--primary)', fontWeight: 700, textTransform: 'uppercase' }}>
                    {blog.category}
                  </span>
                  <h4 style={{ fontSize: '0.98rem', fontWeight: 800, marginTop: '4px', marginBottom: 0, lineHeight: 1.3, height: '40px', overflow: 'hidden' }}>
                    {blog.title}
                  </h4>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <img 
                    src={blog.writerAvatar} 
                    alt={blog.writerName}
                    style={{ width: '24px', height: '24px', borderRadius: '50%', objectFit: 'cover' }}
                  />
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 600 }}>{blog.writerName}</span>
                </div>

                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.68rem',
                  color: 'var(--text-muted)',
                  borderTop: '1px solid var(--border-color)',
                  paddingTop: '0.5rem',
                  marginTop: 'auto'
                }}>
                  <span>Views: <strong>{(blog.views / 1000).toFixed(1)}k</strong></span>
                  <span>Likes: <strong>{blog.likes}</strong></span>
                  <span>Comments: <strong>{blog.comments}</strong></span>
                </div>

                <Link
                  to={`/blog/${blog.slug}`}
                  className="btn btn-primary btn-sm"
                  style={{ width: '100%', borderRadius: '10px', fontSize: '0.75rem', textAlign: 'center', display: 'block', padding: '0.4rem 0' }}
                >
                  Read Blog
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* 9. ACTIVE GROUP DISCUSSIONS                             */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section className="container" style={{ marginTop: '5rem' }}>
        <div style={{ marginBottom: '2.5rem' }}>
          <h2 className="section-heading" style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <MessageSquare size={22} className="text-primary" />
            Active Group Discussions
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Join ongoing discussions happening inside the community circles.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '1.5rem'
        }}>
          {discussions.map(disc => (
            <div
              key={disc.id}
              className="glass"
              style={{
                padding: '1.5rem',
                borderRadius: '20px',
                border: '1px solid var(--border-color)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge badge-secondary" style={{ fontSize: '0.62rem' }}>{disc.groupName}</span>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{disc.lastActive}</span>
              </div>

              <h4 style={{ fontSize: '0.95rem', fontWeight: 800, margin: 0, lineHeight: 1.4, height: '40px', overflow: 'hidden' }}>
                {disc.title}
              </h4>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem', marginTop: 'auto' }}>
                <span>Participants: <strong>{disc.participants}</strong></span>
                <span>Replies: <strong>{disc.comments}</strong></span>
              </div>

              <button 
                onClick={() => navigate(`/community/groups/${disc.slug}`)}
                className="btn btn-secondary btn-sm"
                style={{ width: '100%', borderRadius: '10px', fontSize: '0.75rem', border: '1px solid var(--border-color)' }}
              >
                Join Discussion
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* 10. GROUP LEADERBOARDS                                  */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section className="container" style={{ marginTop: '5rem' }}>
        <div style={{ marginBottom: '2rem' }}>
          <h2 className="section-heading" style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Award size={22} className="text-primary" />
            Group Leaderboards
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Rankings of groups, writers, and topics based on community contribution scores.
          </p>
        </div>

        {/* Leaderboard tabs */}
        <div style={{
          display: 'flex',
          gap: '0.5rem',
          overflowX: 'auto',
          paddingBottom: '0.5rem',
          borderBottom: '1px solid var(--border-color)',
          marginBottom: '2rem'
        }} className="stories-scrollbar-hidden">
          {[
            { id: 'topGroups', label: 'Top Groups' },
            { id: 'mostActive', label: 'Most Active Groups' },
            { id: 'fastestGrowing', label: 'Fastest Growing Groups' },
            { id: 'topWriters', label: 'Top Group Writers' },
            { id: 'discussedTopics', label: 'Most Discussed Topics' }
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

        {/* Leaderboard content Canvas */}
        <div className="glass" style={{
          padding: '1.5rem 2rem',
          borderRadius: '24px',
          border: '1px solid var(--border-color)',
          boxShadow: 'var(--shadow-lg)'
        }}>
          {activeLeaderboardTab === 'topGroups' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {leaderboardGroups.map((g, index) => (
                <div key={g.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.8rem 1.25rem', borderRadius: '14px', backgroundColor: 'rgba(0,0,0,0.15)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: 800, width: '40px' }}>#{index + 1}</span>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 800, margin: 0 }}>{g.name}</h4>
                    <span className="badge badge-secondary" style={{ fontSize: '0.58rem' }}>{g.category}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                    <span><strong>{g.membersCount}</strong> Members</span>
                    <span><strong>{g.weeklyPosts}</strong> Posts/Wk</span>
                    <button onClick={() => handleJoinToggle(g.id)} className="btn btn-secondary btn-sm" style={{ padding: '0.3rem 0.7rem', fontSize: '0.72rem', borderRadius: '10px' }}>
                      {joinedGroups[g.id] ? 'Joined' : 'Join'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeLeaderboardTab === 'mostActive' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {leaderboardActiveGroups.map((g, index) => (
                <div key={g.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.8rem 1.25rem', borderRadius: '14px', backgroundColor: 'rgba(0,0,0,0.15)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: 800, width: '40px' }}>#{index + 1}</span>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 800, margin: 0 }}>{g.name}</h4>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                    <span>Weekly Posts: <strong className="text-primary">{g.weeklyPosts}</strong></span>
                    <span>Discussions: <strong>{g.activeDiscussions}</strong></span>
                    <Link to={`/community/groups/${g.slug}`} className="btn btn-secondary btn-sm" style={{ padding: '0.3rem 0.7rem', fontSize: '0.72rem', borderRadius: '10px' }}>
                      View Circle
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeLeaderboardTab === 'fastestGrowing' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {leaderboardGrowingGroups.map((g, index) => (
                <div key={g.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.8rem 1.25rem', borderRadius: '14px', backgroundColor: 'rgba(0,0,0,0.15)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: 800, width: '40px' }}>#{index + 1}</span>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 800, margin: 0 }}>{g.name}</h4>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                    <span className="badge" style={{ backgroundColor: 'rgba(34, 211, 238, 0.1)', color: 'var(--accent-cyan)' }}>+{g.growth}% Growth</span>
                    <span>Weekly activity: <strong>{g.weeklyPosts} posts</strong></span>
                    <button onClick={() => handleJoinToggle(g.id)} className="btn btn-secondary btn-sm" style={{ padding: '0.3rem 0.7rem', fontSize: '0.72rem', borderRadius: '10px' }}>
                      {joinedGroups[g.id] ? 'Joined' : 'Join'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeLeaderboardTab === 'topWriters' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {allGroupWriters.slice(0, 5).map((w, index) => (
                <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.8rem 1.25rem', borderRadius: '14px', backgroundColor: 'rgba(0,0,0,0.15)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: 800, width: '40px' }}>#{index + 1}</span>
                    <img src={w.avatar} alt={w.name} style={{ width: '30px', height: '30px', borderRadius: '50%', objectFit: 'cover' }} />
                    <div>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: 800, margin: 0 }}>{w.name}</h4>
                      <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Main Circle: {w.mainGroup}</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                    <span>Likes: <strong className="text-primary">{w.likes}</strong></span>
                    <span>Blogs: <strong>{w.blogs}</strong></span>
                    <Link to={`/profile/${w.slug}`} className="btn btn-secondary btn-sm" style={{ padding: '0.3rem 0.7rem', fontSize: '0.72rem', borderRadius: '10px' }}>
                      Profile
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeLeaderboardTab === 'discussedTopics' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {discussedTopics.map((t, index) => (
                <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.8rem 1.25rem', borderRadius: '14px', backgroundColor: 'rgba(0,0,0,0.15)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: 800, width: '40px' }}>#{index + 1}</span>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 800, margin: 0 }}>#{t.topic}</h4>
                    <span className="badge badge-secondary" style={{ fontSize: '0.58rem' }}>Group: {t.groupName}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                    <span>Discussions: <strong className="text-primary">{t.discussionsCount}</strong></span>
                    <Link to={`/community/groups/${t.slug}`} className="btn btn-secondary btn-sm" style={{ padding: '0.3rem 0.7rem', fontSize: '0.72rem', borderRadius: '10px' }}>
                      Explore Topic
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* 11. NEW WRITERS FROM GROUPS                             */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section className="container" style={{ marginTop: '5rem' }}>
        <div style={{ marginBottom: '2.5rem' }}>
          <h2 className="section-heading" style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Users size={22} className="text-primary" />
            New Writers From Groups
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Welcoming the newest creators who joined BlogVerse through topic-based circles.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
          gap: '1.5rem'
        }}>
          {NEW_WRITERS.map(writer => {
            const isFollowing = followedWriters[writer.writerId];
            return (
              <div 
                key={writer.writerId}
                className="glass"
                style={{
                  padding: '1.5rem',
                  borderRadius: '20px',
                  border: '1px solid var(--border-color)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.75rem',
                  textAlign: 'center'
                }}
              >
                <img 
                  src={writer.avatar} 
                  alt={writer.name}
                  style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover', margin: '0 auto', border: '2px solid var(--primary)' }}
                />
                
                <div>
                  <h4 style={{ fontSize: '0.98rem', fontWeight: 800, margin: 0 }}>{writer.name}</h4>
                  <span style={{ fontSize: '0.7rem', color: 'var(--primary)', fontWeight: 700, display: 'block', marginTop: '2px' }}>
                    {writer.expertise}
                  </span>
                  <span className="badge badge-secondary" style={{ fontSize: '0.58rem', marginTop: '6px' }}>
                    Circle: {writer.joinedGroup}
                  </span>
                </div>

                <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.4, margin: '4px 0', height: '40px', overflow: 'hidden' }}>
                  {writer.bio}
                </p>

                <div style={{
                  display: 'flex',
                  justifyContent: 'space-around',
                  backgroundColor: 'rgba(0, 0, 0, 0.15)',
                  padding: '0.5rem',
                  borderRadius: '10px',
                  fontSize: '0.7rem',
                  color: 'var(--text-secondary)'
                }}>
                  <span>Followers: <strong>{writer.followers}</strong></span>
                  <span>Blogs: <strong>{writer.blogs}</strong></span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginTop: '0.25rem' }}>
                  <button
                    onClick={() => handleFollowToggle(writer.writerId)}
                    className={isFollowing ? 'btn btn-secondary btn-sm' : 'btn btn-primary btn-sm'}
                    style={{ borderRadius: '10px', fontSize: '0.75rem' }}
                  >
                    {isFollowing ? 'Following' : 'Follow'}
                  </button>
                  <Link 
                    to={`/profile/${writer.slug}`}
                    className="btn btn-secondary btn-sm"
                    style={{ borderRadius: '10px', fontSize: '0.75rem', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >
                    Profile
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* 12. HOW GROUPS WORK                                     */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section className="container" style={{ marginTop: '5rem' }}>
        <div style={{ marginBottom: '2.5rem', textAlign: 'center' }}>
          <h2 className="section-heading" style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
            <HelpCircle size={22} className="text-primary" />
            How Community Groups Work
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', maxWidth: '480px', margin: '0.25rem auto 0' }}>
            Collaborate, write, and gain massive visibility inside the BlogVerse network in 6 simple steps.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(6, 1fr)',
          gap: '1rem'
        }} className="steps-responsive-grid">
          {[
            { step: "1", title: "Choose Circle", desc: "Select a group that matches your niche.", icon: <Globe size={16} /> },
            { step: "2", title: "Join Group", desc: "Subscribe to stay in loop with members.", icon: <PlusCircle size={16} /> },
            { step: "3", title: "Read & Discuss", desc: "Explore articles and comment on discussions.", icon: <MessageSquare size={16} /> },
            { step: "4", title: "Follow Writers", desc: "Connect with expert creators inside.", icon: <UserPlus size={16} /> },
            { step: "5", title: "Publish Blogs", desc: "Write blogs tagged under group topics.", icon: <Edit size={16} /> },
            { step: "6", title: "Grow Identity", desc: "Earn followers and leaderboard ranks.", icon: <Trophy size={16} /> }
          ].map((item, idx) => (
            <div 
              key={idx}
              className="glass"
              style={{
                padding: '1.25rem',
                borderRadius: '16px',
                border: '1px solid var(--border-color)',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
                position: 'relative'
              }}
            >
              <div style={{
                position: 'absolute', top: '-10px', left: '50%', transform: 'translateX(-50%)',
                width: '20px', height: '20px', borderRadius: '50%', backgroundColor: 'var(--primary)',
                color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.7rem', fontWeight: 800, border: '2px solid var(--bg-primary)'
              }}>
                {item.step}
              </div>

              <div style={{
                width: '32px', height: '32px', borderRadius: '50%',
                backgroundColor: 'rgba(34, 211, 238, 0.1)', color: 'var(--accent-cyan)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0.5rem auto 0'
              }}>
                {item.icon}
              </div>

              <h4 style={{ fontSize: '0.85rem', fontWeight: 800, margin: 0 }}>{item.title}</h4>
              <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', lineHeight: 1.3, margin: 0 }}>
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* 13. GROUPS CTA SECTION                                  */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section className="container" style={{ marginTop: '5.5rem' }}>
        <div className="glass" style={{
          padding: '4rem 2rem',
          borderRadius: '28px',
          border: '1px solid rgba(34, 211, 238, 0.35)',
          background: 'linear-gradient(135deg, rgba(34, 211, 238, 0.1) 0%, rgba(167, 139, 250, 0.05) 100%)',
          textAlign: 'center',
          boxShadow: 'var(--shadow-xl)',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <h2 className="section-heading" style={{ fontSize: '2rem', marginBottom: '0.75rem', background: 'linear-gradient(to right, #ffffff, var(--accent-cyan))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Find your writing circle on BlogVerse.
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', maxWidth: '580px', margin: '0 auto 2.5rem', lineHeight: 1.6 }}>
            Join a group, meet creators, explore ideas, and start writing with people who share your interests.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <a href="#all-groups-section" className="btn btn-primary" style={{ gap: '0.5rem', borderRadius: '25px', padding: '0.75rem 1.75rem' }}>
              Explore Groups
            </a>
            <Link to="/write" className="btn btn-secondary" style={{ gap: '0.5rem', borderRadius: '25px', padding: '0.75rem 1.75rem', border: '1px solid var(--border-color)' }}>
              Start Writing
            </Link>
            <Link to="/writers" className="btn btn-secondary" style={{ gap: '0.5rem', borderRadius: '25px', padding: '0.75rem 1.75rem', border: '1px solid var(--border-color)' }}>
              Explore Writers
            </Link>
          </div>
        </div>
      </section>

      {/* Styled Responsive adjustments overrides */}
      <style>{`
        @media (max-width: 992px) {
          .steps-responsive-grid {
            grid-template-columns: repeat(3, 1fr) !important;
            gap: 1.5rem !important;
          }
          .filters-responsive-row {
            grid-template-columns: 1fr !important;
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
        }
      `}</style>

    </div>
  );
}
