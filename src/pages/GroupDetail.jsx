import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  Users, MessageSquare, PlusCircle, Check, Briefcase, GraduationCap, 
  Target, Cpu, Code, Compass, Coffee, TrendingUp, Flame, Star, Award, 
  ChevronLeft, BookOpen, Heart, Eye, ArrowRight, Crown, Globe, HelpCircle,
  Plus, Send, X, ShieldAlert
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { INITIAL_GROUPS, INITIAL_GROUP_DISCUSSIONS, INITIAL_GROUP_BLOGS } from '../firebase/communityData';

export default function GroupDetail() {
  const { groupSlug } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Core databases
  const [groups, setGroups] = useState([]);
  const [allDiscussions, setAllDiscussions] = useState([]);
  const [allBlogs, setAllBlogs] = useState([]);
  
  // Local interaction states
  const [joinedGroups, setJoinedGroups] = useState({});
  const [followedWriters, setFollowedWriters] = useState({});
  
  // Custom thread creation state
  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [newTopicParticipants, setNewTopicParticipants] = useState(1);
  const [newTopicComments, setNewTopicComments] = useState(0);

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
      setAllDiscussions(JSON.parse(storedDisc));
    } else {
      localStorage.setItem('bv_group_discussions', JSON.stringify(INITIAL_GROUP_DISCUSSIONS));
      setAllDiscussions(INITIAL_GROUP_DISCUSSIONS);
    }

    // 3. Blogs
    const storedBlogs = localStorage.getItem('bv_group_blogs');
    if (storedBlogs) {
      setAllBlogs(JSON.parse(storedBlogs));
    } else {
      localStorage.setItem('bv_group_blogs', JSON.stringify(INITIAL_GROUP_BLOGS));
      setAllBlogs(INITIAL_GROUP_BLOGS);
    }

    // 4. User states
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

  // Find target group
  const group = groups.find(g => g.slug === groupSlug);

  if (!group) {
    return (
      <div className="container" style={{ padding: '6rem 2rem', textAlign: 'center' }}>
        <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>Group Not Found</h2>
        <p style={{ color: 'var(--text-secondary)', margin: '1rem 0 2rem' }}>
          The community circle you are trying to view does not exist or has been archived.
        </p>
        <Link to="/community/groups" className="btn btn-primary" style={{ borderRadius: '20px' }}>
          Back to Groups Hub
        </Link>
      </div>
    );
  }

  // Handle Join Circle toggle
  const handleJoinToggle = () => {
    if (!user) {
      alert("Please sign in to join community circles!");
      return;
    }

    const isMember = joinedGroups[group.id];
    const updatedJoined = { ...joinedGroups, [group.id]: !isMember };
    setJoinedGroups(updatedJoined);
    localStorage.setItem(`bv_joined_groups_${user.uid}`, JSON.stringify(updatedJoined));

    // Update group members count and members list
    const updatedGroups = groups.map(g => {
      if (g.id === group.id) {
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

  // Create discussion thread
  const handleCreateDiscussion = (e) => {
    e.preventDefault();
    if (!user) {
      alert("Please sign in to create a thread!");
      return;
    }
    if (!newTopicTitle.trim()) {
      alert("Please enter a discussion title.");
      return;
    }

    const newThread = {
      id: `discussion-${Math.random().toString(36).substring(2, 9)}`,
      groupId: group.id,
      groupName: group.name,
      title: newTopicTitle.trim(),
      category: group.category,
      participants: 1,
      comments: 0,
      lastActive: "Just now",
      slug: group.slug
    };

    const updatedDisc = [newThread, ...allDiscussions];
    setAllDiscussions(updatedDisc);
    localStorage.setItem('bv_group_discussions', JSON.stringify(updatedDisc));
    setNewTopicTitle('');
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

  const isMember = joinedGroups[group.id];

  // Specific Group Content
  const groupBlogsList = allBlogs.filter(b => b.groupId === group.id);
  const groupDiscussionsList = allDiscussions.filter(d => d.groupId === group.id);
  const similarGroups = groups.filter(g => g.category === group.category && g.id !== group.id);

  return (
    <div style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)', paddingBottom: '6rem' }}>
      
      {/* Header breadcrumb bar */}
      <div className="container" style={{ paddingTop: '2.5rem', paddingBottom: '1rem' }}>
        <Link 
          to="/community/groups" 
          style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.88rem', fontWeight: 600 }}
          className="nav-link-hover"
        >
          <ChevronLeft size={16} /> Back to Groups Hub
        </Link>
      </div>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* 1. GROUP HERO SECTION                                   */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section style={{
        padding: '3rem 0 3.5rem',
        background: `radial-gradient(circle at 10% 30%, ${group.glow || 'rgba(59,130,246,0.1)'}, transparent 50%), var(--hero-gradient)`,
        borderBottom: '1px solid var(--border-color)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div className="container" style={{
          display: 'grid',
          gridTemplateColumns: '1.3fr 0.7fr',
          gap: '3rem',
          alignItems: 'center'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
              <div style={{
                width: '42px', height: '42px', borderRadius: '12px',
                backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-cyan)'
              }}>
                {renderGroupIcon(group.icon, 20)}
              </div>
              <span className="badge badge-primary" style={{ background: 'var(--primary)', color: '#ffffff' }}>
                {group.category} Group
              </span>
              <span className="badge badge-secondary" style={{ color: 'var(--warning)', border: '1px solid rgba(245, 158, 11, 0.2)' }}>
                +{group.growth}% Growth
              </span>
            </div>

            <h1 className="section-heading" style={{
              fontSize: 'clamp(2.2rem, 5vw, 3.2rem)',
              lineHeight: 1.1,
              letterSpacing: '-1.5px',
              marginBottom: '1rem',
              color: 'var(--text-primary)'
            }}>
              {group.name}
            </h1>
            <p style={{
              color: 'var(--text-secondary)',
              fontSize: 'clamp(1rem, 2.5vw, 1.15rem)',
              lineHeight: 1.6,
              maxWidth: '650px',
              marginBottom: '2rem'
            }}>
              {group.description}
            </p>

            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              {isMember ? (
                <button 
                  onClick={handleJoinToggle}
                  className="btn btn-secondary" 
                  style={{ gap: '0.5rem', borderRadius: '25px', padding: '0.65rem 1.5rem', display: 'flex', alignItems: 'center' }}
                >
                  <Check size={16} className="text-success" /> Subscribed to Circle
                </button>
              ) : (
                <button 
                  onClick={handleJoinToggle}
                  className="btn btn-primary" 
                  style={{ gap: '0.5rem', borderRadius: '25px', padding: '0.65rem 1.5rem' }}
                >
                  Join Community Group
                </button>
              )}
              
              <Link 
                to="/write" 
                className="btn btn-secondary" 
                style={{ gap: '0.5rem', borderRadius: '25px', padding: '0.65rem 1.5rem', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center' }}
              >
                Write Blog for Group
              </Link>
            </div>
          </div>

          {/* Group details panel */}
          <div className="glass" style={{
            padding: '2rem',
            borderRadius: '24px',
            border: '1px solid var(--border-color)',
            background: 'rgba(0, 0, 0, 0.25)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.25rem'
          }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 800, margin: 0, textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.5px' }}>
              Circle Parameters
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
              <div>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Members</span>
                <strong style={{ display: 'block', fontSize: '1.2rem', color: 'var(--primary)' }}>{group.membersCount}</strong>
              </div>
              <div>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Active Topics</span>
                <strong style={{ display: 'block', fontSize: '1.2rem', color: 'var(--accent-cyan)' }}>{group.activeDiscussions}</strong>
              </div>
              <div>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Weekly Posts</span>
                <strong style={{ display: 'block', fontSize: '1.2rem', color: 'var(--accent-purple)' }}>{group.weeklyPosts}</strong>
              </div>
              <div>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Rank Position</span>
                <strong style={{ display: 'block', fontSize: '1.2rem', color: 'var(--warning)' }}>#1 Circle</strong>
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem', marginTop: '0.5rem' }}>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>
                TRENDING TOPIC
              </span>
              <strong style={{ fontSize: '0.85rem', color: '#ffffff' }}>#{group.trendingTopic}</strong>
            </div>
          </div>
        </div>
      </section>

      {/* Main split canvas */}
      <div className="container" style={{ marginTop: '4rem' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1.8fr 1.2fr',
          gap: '2.5rem'
        }} className="groups-detail-grid">
          
          {/* LEFT SIDE: LATEST BLOGS & DISCUSSIONS */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3.5rem' }}>
            
            {/* 1. Latest blogs in group */}
            <div>
              <div style={{ marginBottom: '1.75rem' }}>
                <h3 style={{ fontSize: '1.3rem', fontWeight: 800, margin: 0 }}>Latest Blogs in Group</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                  Read articles compiled by members of {group.name}.
                </p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {groupBlogsList.length > 0 ? (
                  groupBlogsList.map(blog => (
                    <div 
                      key={blog.id} 
                      className="glass" 
                      style={{
                        padding: '1.5rem',
                        borderRadius: '20px',
                        border: '1px solid var(--border-color)',
                        display: 'grid',
                        gridTemplateColumns: '150px 1fr',
                        gap: '1.5rem'
                      }}
                      className="detail-blog-row-grid"
                    >
                      <div style={{ height: '110px', borderRadius: '12px', overflow: 'hidden' }}>
                        <img 
                          src={blog.coverImage} 
                          alt={blog.title} 
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', minWidth: 0 }}>
                        <h4 style={{ fontSize: '1.02rem', fontWeight: 800, margin: 0, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                          <Link to={`/blog/${blog.slug}`} style={{ color: 'inherit', textDecoration: 'none' }} className="nav-link-hover">
                            {blog.title}
                          </Link>
                        </h4>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <img 
                            src={blog.writerAvatar} 
                            alt={blog.writerName}
                            style={{ width: '22px', height: '22px', borderRadius: '50%', objectFit: 'cover' }}
                          />
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{blog.writerName}</span>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '0.5rem', marginTop: 'auto', fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                          <div style={{ display: 'flex', gap: '1rem' }}>
                            <span>Likes: <strong>{blog.likes}</strong></span>
                            <span>Comments: <strong>{blog.comments}</strong></span>
                          </div>
                          <Link to={`/blog/${blog.slug}`} className="btn btn-secondary btn-sm" style={{ padding: '0.2rem 0.5rem', fontSize: '0.65rem', borderRadius: '8px' }}>
                            Read Blog
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="glass" style={{ padding: '3rem', textAlign: 'center', borderRadius: '18px' }}>
                    <p style={{ color: 'var(--text-muted)', margin: 0 }}>No blogs posted in this group yet. Write the first draft!</p>
                  </div>
                )}
              </div>
            </div>

            {/* 2. Group discussions */}
            <div>
              <div style={{ marginBottom: '1.75rem' }}>
                <h3 style={{ fontSize: '1.3rem', fontWeight: 800, margin: 0 }}>Active Group Discussions</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                  Ask questions, collaborate, and chat with members.
                </p>
              </div>

              {/* Start discussion form */}
              <div className="glass" style={{ padding: '1.5rem', borderRadius: '18px', border: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
                <form onSubmit={handleCreateDiscussion} style={{ display: 'flex', gap: '0.75rem' }}>
                  <input 
                    type="text" 
                    placeholder="Ask a question or start a discussion thread..." 
                    value={newTopicTitle}
                    onChange={e => setNewTopicTitle(e.target.value)}
                    style={{
                      flexGrow: 1,
                      padding: '0.55rem 1rem',
                      borderRadius: '10px',
                      backgroundColor: 'rgba(0,0,0,0.2)',
                      border: '1px solid var(--border-color)',
                      color: '#ffffff',
                      fontSize: '0.82rem'
                    }}
                  />
                  <button type="submit" className="btn btn-primary" style={{ padding: '0.55rem 1rem', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Send size={14} /> Send
                  </button>
                </form>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {groupDiscussionsList.map(disc => (
                  <div 
                    key={disc.id} 
                    className="glass" 
                    style={{
                      padding: '1.25rem 1.5rem',
                      borderRadius: '16px',
                      border: '1px solid var(--border-color)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <div>
                      <h4 style={{ fontSize: '0.92rem', fontWeight: 850, margin: 0 }}>{disc.title}</h4>
                      <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', display: 'block', marginTop: '2px' }}>
                        Last active {disc.lastActive}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                      <div style={{ textAlign: 'center' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 800 }}>{disc.comments}</span>
                        <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>Replies</span>
                      </div>
                      <button 
                        onClick={() => alert(`Discussion chat room for ${disc.title} is coming soon!`)}
                        className="btn btn-secondary btn-sm"
                        style={{ borderRadius: '8px', padding: '0.3rem 0.6rem', fontSize: '0.68rem', border: '1px solid var(--border-color)' }}
                      >
                        Enter Discussion
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* RIGHT SIDE: MEMBERS & TOP WRITERS */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
            
            {/* 1. Group members list */}
            <div className="glass" style={{
              padding: '1.75rem',
              borderRadius: '24px',
              border: '1px solid var(--border-color)'
            }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Users size={18} className="text-primary" /> Members list
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {group.members && group.members.map((member) => (
                  <div key={member.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <img 
                        src={member.avatar} 
                        alt={member.name}
                        style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }}
                      />
                      <div>
                        <h4 style={{ fontSize: '0.88rem', fontWeight: 800, margin: 0 }}>{member.name}</h4>
                        <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>{member.role}</span>
                      </div>
                    </div>

                    <Link 
                      to={`/profile/${member.slug}`} 
                      className="btn btn-secondary btn-sm"
                      style={{ padding: '0.25rem 0.5rem', fontSize: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}
                    >
                      Profile
                    </Link>
                  </div>
                ))}
              </div>
            </div>

            {/* 2. Similar groups */}
            <div className="glass" style={{
              padding: '1.75rem',
              borderRadius: '24px',
              border: '1px solid var(--border-color)'
            }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Globe size={18} className="text-primary" /> Similar Groups
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {similarGroups.length > 0 ? (
                  similarGroups.map(g => (
                    <div key={g.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <h4 style={{ fontSize: '0.88rem', fontWeight: 800, margin: 0 }}>{g.name}</h4>
                        <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>{g.membersCount} members</span>
                      </div>
                      <Link 
                        to={`/community/groups/${g.slug}`} 
                        className="btn btn-secondary btn-sm"
                        style={{ padding: '0.25rem 0.5rem', fontSize: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}
                      >
                        Explore
                      </Link>
                    </div>
                  ))
                ) : (
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: 0 }}>No similar groups found in category.</p>
                )}
              </div>
            </div>

          </div>

        </div>
      </div>

      {/* Styled Responsive adjustments */}
      <style>{`
        @media (max-width: 992px) {
          .groups-detail-grid {
            grid-template-columns: 1fr !important;
            gap: 2.5rem !important;
          }
          .detail-blog-row-grid {
            grid-template-columns: 120px 1fr !important;
          }
        }
        @media (max-width: 576px) {
          .detail-blog-row-grid {
            grid-template-columns: 1fr !important;
          }
          .detail-blog-row-grid > div:first-child {
            height: 140px !important;
          }
        }
      `}</style>

    </div>
  );
}
