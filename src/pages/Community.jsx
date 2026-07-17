import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { blogService } from '../firebase/blogService';
import { useAuth } from '../hooks/useAuth';
import BackToTop from '../components/BackToTop';
import { INITIAL_CHALLENGES, INITIAL_GROUPS } from '../firebase/communityData';
import { 
  MessageSquare, Users, Award, Star, ArrowRight, PlusCircle, Check, 
  Send, User, ChevronLeft, ChevronRight, X, Clock, Eye, Heart, 
  HelpCircle, Share2, ThumbsUp, Sparkles, MessageCircle, BookOpen, 
  UserPlus, Flame, Crown, Trophy, TrendingUp, Zap, Bookmark, Lock,
  Cpu, GraduationCap, Briefcase, Code, Newspaper, Compass, Film, Coffee
} from 'lucide-react';

const DISCUSSION_CATEGORIES = ['General', 'Technology', 'Career', 'Coding', 'AI', 'Lifestyle', 'Q&A'];

const CATEGORY_COLORS = {
  'General': { text: '#3b82f6', bg: 'rgba(59, 130, 246, 0.1)' },
  'Technology': { text: '#a78bfa', bg: 'rgba(167, 139, 250, 0.1)' },
  'Career': { text: '#f59e0b', bg: 'rgba(245, 158, 11, 0.1)' },
  'Coding': { text: '#10b981', bg: 'rgba(16, 185, 129, 0.1)' },
  'AI': { text: '#ec4899', bg: 'rgba(236, 72, 153, 0.1)' },
  'Lifestyle': { text: '#64748b', bg: 'rgba(100, 116, 139, 0.1)' },
  'Q&A': { text: '#06b6d4', bg: 'rgba(6, 182, 212, 0.1)' }
};

// Announcement items data
const ANNOUNCEMENTS = [
  {
    id: 'ann-1',
    title: 'AI Writing Assistant is now available',
    description: 'Writers can now generate titles, outlines, summaries, and content suggestions while writing blogs. Click standard edit to test AI generation.',
    type: 'New Feature',
    date: '2 hours ago',
    glow: 'rgba(34, 211, 238, 0.4)'
  },
  {
    id: 'ann-2',
    title: 'Weekly Writing Challenge started',
    description: 'Join this week’s challenge and write about your best learning journey. Winners get 250 Pts and a gold badge.',
    type: 'Challenge Update',
    date: '1 day ago',
    glow: 'rgba(245, 158, 11, 0.4)'
  },
  {
    id: 'ann-3',
    title: 'Top Writers leaderboard refreshed',
    description: 'New rankings are live based on followers, likes, articles, and engagement. See the new leaderboards below.',
    type: 'Community Update',
    date: '2 days ago',
    glow: 'rgba(167, 139, 250, 0.4)'
  },
  {
    id: 'ann-4',
    title: 'Community Groups are launching',
    description: 'Join topic-based groups like AI Writers Circle, Coding Learners, and Career Growth Club to meet other creators.',
    type: 'Platform Update',
    date: '4 days ago',
    glow: 'rgba(59, 130, 246, 0.4)'
  }
];

// Curated mock events
const EVENTS = [
  {
    id: 'event-1',
    title: 'Sunday Writing Sprint',
    description: 'Join writers for a focused 60-minute writing session and publish your weekly idea.',
    category: 'Writing',
    type: 'Writing Sprint',
    date: 'Next Sunday, 10:00 AM',
    participants: 86,
    avatars: [
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&auto=format&fit=crop&q=80'
    ]
  },
  {
    id: 'event-2',
    title: 'AI Blog Challenge Showcase',
    description: 'Write a blog explaining one AI tool that can help students or creators and showcase it live.',
    category: 'AI',
    type: 'Challenge',
    date: 'Next Wednesday, 6:00 PM',
    participants: 124,
    avatars: [
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=80&auto=format&fit=crop&q=80'
    ]
  },
  {
    id: 'event-3',
    title: 'Career Writing Week Panel',
    description: 'Share career lessons, interview preparation tips, or fresher growth stories with guest editors.',
    category: 'Career',
    type: 'Theme Week',
    date: 'July 5 - July 12',
    participants: 210,
    avatars: [
      { url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=80&auto=format&fit=crop&q=80' },
      { url: 'https://images.unsplash.com/photo-1500048993953-d23a436266cf?w=80&auto=format&fit=crop&q=80' },
      { url: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=80&auto=format&fit=crop&q=80' }
    ]
  },
  {
    id: 'event-4',
    title: 'Coding Explanation Contest',
    description: 'Explain one programming concept in a beginner-friendly way. Best explainer wins 500 Pts.',
    category: 'Coding',
    type: 'Contest',
    date: 'Closes Friday, 11:59 PM',
    participants: 95,
    avatars: [
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=80&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1548142813-c348350df52b?w=80&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&auto=format&fit=crop&q=80'
    ]
  },
  {
    id: 'event-5',
    title: 'Blog Review Session',
    description: 'Submit your blogs live on Discord voice channel and get constructive design and SEO feedback.',
    category: 'Community',
    type: 'Review Session',
    date: 'Next Saturday, 4:00 PM',
    participants: 145,
    avatars: [
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80&auto=format&fit=crop&q=80'
    ]
  }
];

export default function Community() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const storiesRowRef = useRef(null);

  // Core database states
  const [writers, setWriters] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [discussions, setDiscussions] = useState([]);
  const [followedWriters, setFollowedWriters] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeStory, setActiveStory] = useState(null);

  // Challenges preview state
  const [communityChallenges, setCommunityChallenges] = useState(INITIAL_CHALLENGES);
  const [localJoined, setLocalJoined] = useState({});

  // Expansion Feature States
  const [polls, setPolls] = useState([]);
  const [votedPolls, setVotedPolls] = useState({});
  const [groups, setGroups] = useState([]);
  const [joinedGroups, setJoinedGroups] = useState({});
  const [eventsRegistered, setEventsRegistered] = useState({});
  const [activeLeaderboardTab, setActiveLeaderboardTab] = useState('writers');

  // Discussion Posting Form
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newCategory, setNewCategory] = useState('General');
  const [isPosting, setIsPosting] = useState(false);

  // Challenge Subscriptions
  const [joinedChallenge, setJoinedChallenge] = useState(false);
  const [challengeEntries, setChallengeEntries] = useState(48);

  // Pre-seed static stories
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
      relatedBlogSlug: "minimalist-habits-for-a-clearer-mind",
      time: "2h ago"
    },
    {
      id: "story-2",
      writerId: "user-alex",
      writerName: "Alex Devlin",
      writerAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
      type: "Achievement",
      title: "1K likes reached",
      message: "My clean code blog crossed 1K likes today! Thanks for reading!",
      image: "https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=600&auto=format&fit=crop&q=80",
      relatedBlogSlug: "why-clean-code-matters-in-real-projects",
      time: "5h ago"
    },
    {
      id: "story-3",
      writerId: "user-priya",
      writerName: "Priya Sharma",
      writerAvatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80",
      type: "Trending Post",
      title: "Going Viral!",
      message: "My latest post on online learning is trending #1 in Education today.",
      image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop&q=80",
      relatedBlogSlug: "how-online-learning-is-changing-classrooms",
      time: "8h ago"
    },
    {
      id: "story-4",
      writerId: "user-rohan",
      writerName: "Rohan Mehta",
      writerAvatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80",
      type: "Portfolio Tips",
      title: "Portfolio Reviews",
      message: "Doing free portfolio reviews for my followers. Drop your links in the comments!",
      image: "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=600&auto=format&fit=crop&q=80",
      relatedBlogSlug: "how-to-build-a-strong-internship-portfolio",
      time: "1d ago"
    },
    {
      id: "story-5",
      writerId: "user-maya",
      writerName: "Maya Iyer",
      writerAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      type: "AI Research",
      title: "Generative AI notes",
      message: "Putting together a list of the best AI college project ideas. Stay tuned!",
      image: "https://images.unsplash.com/photo-1677442136019-21780efad99a?w=600&auto=format&fit=crop&q=80",
      relatedBlogSlug: "ai-project-ideas-for-college-students",
      time: "1d ago"
    },
    {
      id: "story-6",
      writerId: "user-riyasen",
      writerName: "Riya Sen",
      writerAvatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&auto=format&fit=crop&q=80",
      type: "Motivation Hacks",
      title: "Consistent Habits",
      message: "Working on a summary of morning routines that help creators focus under pressure.",
      image: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=600&auto=format&fit=crop&q=80",
      relatedBlogSlug: "minimalist-habits-for-a-clearer-mind",
      time: "2d ago"
    }
  ];

  // Curated mock discussions to seed if none exist
  const DEFAULT_DISCUSSIONS = [
    {
      discussionId: 'disc-1',
      title: 'What programming languages are you focusing on in 2026?',
      content: 'I have been digging deep into Go and Rust for microservices. I feel like Node.js is still super relevant, but typed compiled languages are getting so much traction. What are your thoughts on where developers should invest their time this year?',
      category: 'Coding',
      writerId: 'user-alex',
      writerName: 'Alex Devlin',
      writerAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      likes: 24,
      likedBy: [],
      replies: 18,
      views: 185,
      createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString()
    },
    {
      discussionId: 'disc-2',
      title: 'How are you using AI coding tools responsibly?',
      content: 'GitHub Copilot and ChatGPT are amazing for drafting boilerplates and troubleshooting bug messages. But I am noticing junior developers copying code without understanding the underlying logic. How do you balance speed vs deep learning?',
      category: 'AI',
      writerId: 'user-maya',
      writerName: 'Maya Iyer',
      writerAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      likes: 19,
      likedBy: [],
      replies: 12,
      views: 142,
      createdAt: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString()
    },
    {
      discussionId: 'disc-3',
      title: 'Common resume mistakes freshers make when applying for remote jobs',
      content: 'Having reviewed over 50 portfolios this month, the most common issue is focusing too much on academic projects rather than real-world collaboration. If you have no job experience, contribute to open source or build apps for actual local businesses!',
      category: 'Career',
      writerId: 'user-karan',
      writerName: 'Karan Malhotra',
      writerAvatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
      likes: 31,
      likedBy: [],
      replies: 26,
      views: 295,
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      discussionId: 'disc-4',
      title: 'Digital Minimalism: How to structure your phone to prevent screen addiction',
      content: 'I recently disabled all notifications except direct calls, set a grayscale filter, and placed all social apps in nested folders. My daily screen time dropped from 5.5 hours to 1.5 hours. Has anyone else tried severe digital fasts?',
      category: 'Lifestyle',
      writerId: 'user-sophia',
      writerName: 'Sophia Carter',
      writerAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
      likes: 42,
      likedBy: [],
      replies: 34,
      views: 380,
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];

  // DEFAULT_GROUPS removed in favor of INITIAL_GROUPS from communityData.js

  // Curated mock polls
  const DEFAULT_POLLS = [
    {
      id: "poll-1",
      question: "Which topic should BlogVerse writers cover this week?",
      category: "Writing Prompts",
      options: [
        { label: "AI Tools for Students", votes: 128 },
        { label: "React Development Tips", votes: 94 },
        { label: "Career Growth for Freshers", votes: 76 },
        { label: "Productivity Habits", votes: 65 }
      ],
      timeLeft: "2 days left",
      status: "active"
    },
    {
      id: "poll-2",
      question: "What type of blogs do you prefer reading?",
      category: "Reader Preferences",
      options: [
        { label: "Short Quick Reads", votes: 85 },
        { label: "Deep Dive Articles", votes: 194 },
        { label: "Personal Stories", votes: 112 },
        { label: "Tutorial Guides", votes: 156 }
      ],
      timeLeft: "4 days left",
      status: "active"
    },
    {
      id: "poll-3",
      question: "Which category should get more weekly challenges?",
      category: "Platform Prompts",
      options: [
        { label: "Coding", votes: 145 },
        { label: "AI", votes: 132 },
        { label: "Career", votes: 98 },
        { label: "Motivation", votes: 82 }
      ],
      timeLeft: "12 hours left",
      status: "active"
    },
    {
      id: "poll-4",
      question: "Should AI assistance be used while writing blogs?",
      category: "Industry Debate",
      options: [
        { label: "Yes, it helps writers brainstorm", votes: 215 },
        { label: "No, writing should be fully manual", votes: 78 },
        { label: "Only for structure suggestions", votes: 165 },
        { label: "Only for grammar and title check", votes: 92 }
      ],
      timeLeft: "Closed",
      status: "closed"
    }
  ];

  // Required 14 Badges
  const BADGES = [
    { id: "b-1", name: "First Blog Published", description: "Publish your first blog on BlogVerse.", category: "Writer Growth", rarity: "Common", progress: { current: 1, target: 1 }, unlocked: true, color: "rgba(59, 130, 246, 0.15)", border: "#3b82f6" },
    { id: "b-2", name: "100 Followers Club", description: "Reach 100 followers on your creator profile.", category: "Writer Growth", rarity: "Rare", progress: { current: 72, target: 100 }, unlocked: false, color: "rgba(34, 211, 238, 0.15)", border: "#22d3ee" },
    { id: "b-3", name: "500 Followers Club", description: "Reach 500 followers on your creator profile.", category: "Writer Growth", rarity: "Epic", progress: { current: 72, target: 500 }, unlocked: false, color: "rgba(167, 139, 250, 0.15)", border: "#a78bfa" },
    { id: "b-4", name: "1K Followers Creator", description: "Reach 1,000 followers and unlock premium status.", category: "Writer Growth", rarity: "Legendary", progress: { current: 72, target: 1000 }, unlocked: false, color: "rgba(245, 158, 11, 0.15)", border: "#f59e0b" },
    { id: "b-5", name: "Best Content Creator", description: "Get the highest weekly engagement across blogs.", category: "Content Quality", rarity: "Legendary", progress: { current: 1, target: 1 }, unlocked: true, color: "rgba(245, 158, 11, 0.15)", border: "#f59e0b" },
    { id: "b-6", name: "Emerging Writer", description: "Gain strong engagement score as a new writer.", category: "Writer Growth", rarity: "Rare", progress: { current: 1, target: 1 }, unlocked: true, color: "rgba(167, 139, 250, 0.15)", border: "#a78bfa" },
    { id: "b-7", name: "Active Creator", description: "Publish blogs consistently for multiple weeks.", category: "Consistency", rarity: "Rare", progress: { current: 3, target: 5 }, unlocked: false, color: "rgba(16, 185, 129, 0.15)", border: "#10b981" },
    { id: "b-8", name: "Top Commented Blog", description: "Receive the highest comments count on a blog.", category: "Engagement", rarity: "Epic", progress: { current: 1, target: 1 }, unlocked: true, color: "rgba(167, 139, 250, 0.15)", border: "#a78bfa" },
    { id: "b-9", name: "Most Liked Blog", description: "Receive the most likes on a blog in the network.", category: "Engagement", rarity: "Epic", progress: { current: 1, target: 1 }, unlocked: true, color: "rgba(236, 72, 153, 0.15)", border: "#ec4899" },
    { id: "b-10", name: "Reader Favorite", description: "Your blog becomes one of the most bookmarked blogs.", category: "Content Quality", rarity: "Epic", progress: { current: 8, target: 10 }, unlocked: false, color: "rgba(34, 211, 238, 0.15)", border: "#22d3ee" },
    { id: "b-11", name: "Challenge Winner", description: "Win any weekly writing challenge in the community.", category: "Challenge", rarity: "Epic", progress: { current: 1, target: 1 }, unlocked: true, color: "rgba(245, 158, 11, 0.15)", border: "#f59e0b" },
    { id: "b-12", name: "Helpful Member", description: "Contribute useful comments and discussion replies.", category: "Community", rarity: "Rare", progress: { current: 8, target: 15 }, unlocked: false, color: "rgba(16, 185, 129, 0.15)", border: "#10b981" },
    { id: "b-13", name: "Topic Expert", description: "Publish 5 high-quality blogs in one category.", category: "Leadership", rarity: "Epic", progress: { current: 3, target: 5 }, unlocked: false, color: "rgba(167, 139, 250, 0.15)", border: "#a78bfa" },
    { id: "b-14", name: "Trending Voice", description: "Your blog or creator profile trends in the community.", category: "Engagement", rarity: "Legendary", progress: { current: 1, target: 1 }, unlocked: true, color: "rgba(245, 158, 11, 0.15)", border: "#f59e0b" }
  ];

  // Fetch core databases
  useEffect(() => {
    async function loadData() {
      try {
        const [allUsers, allBlogs] = await Promise.all([
          blogService.getUsers(),
          blogService.getBlogs()
        ]);

        const standardWriters = allUsers.filter(u => u.role !== 'admin');
        setWriters(standardWriters);
        
        // Pick top community-picked blogs
        const sortedBlogs = [...allBlogs].sort((a, b) => b.likesCount - a.likesCount);
        setBlogs(sortedBlogs.slice(0, 3));

        if (user) {
          const followMap = {};
          for (const w of standardWriters) {
            followMap[w.uid] = blogService.isFollowingWriter(w.uid, user.uid);
          }
          setFollowedWriters(followMap);
        }

        // Load discussions
        const storedDisc = localStorage.getItem('bv_discussions');
        if (storedDisc) {
          setDiscussions(JSON.parse(storedDisc));
        } else {
          localStorage.setItem('bv_discussions', JSON.stringify(DEFAULT_DISCUSSIONS));
          setDiscussions(DEFAULT_DISCUSSIONS);
        }

        // Load polls state
        const storedPolls = localStorage.getItem('bv_polls');
        if (storedPolls) {
          setPolls(JSON.parse(storedPolls));
        } else {
          localStorage.setItem('bv_polls', JSON.stringify(DEFAULT_POLLS));
          setPolls(DEFAULT_POLLS);
        }

        // Load user voted polls
        const userVotes = localStorage.getItem(`bv_voted_polls_${user?.uid || 'guest'}`);
        if (userVotes) {
          setVotedPolls(JSON.parse(userVotes));
        }

        // Load groups state
        const storedGroups = localStorage.getItem('bv_groups');
        if (storedGroups) {
          setGroups(JSON.parse(storedGroups));
        } else {
          localStorage.setItem('bv_groups', JSON.stringify(INITIAL_GROUPS));
          setGroups(INITIAL_GROUPS);
        }

        // Load user joined groups
        const userGroups = localStorage.getItem(`bv_joined_groups_${user?.uid || 'guest'}`);
        if (userGroups) {
          setJoinedGroups(JSON.parse(userGroups));
        }

        // Load challenges state
        const storedCh = localStorage.getItem('bv_challenges');
        if (storedCh) {
          setCommunityChallenges(JSON.parse(storedCh));
        } else {
          localStorage.setItem('bv_challenges', JSON.stringify(INITIAL_CHALLENGES));
          setCommunityChallenges(INITIAL_CHALLENGES);
        }

        // Load user joined challenges
        const storedJoinedChallenges = localStorage.getItem(`bv_joined_challenges_${user?.uid || 'guest'}`);
        if (storedJoinedChallenges) {
          setLocalJoined(JSON.parse(storedJoinedChallenges));
        }
      } catch (err) {
        console.error("Community data loading error:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [user]);

  // Handle Follow Toggle
  const handleFollowToggle = async (writerId) => {
    if (!user) {
      alert("Sign in to follow creators.");
      return;
    }
    try {
      const isFollowing = await blogService.toggleFollowWriter(writerId, user.uid);
      setFollowedWriters(prev => ({ ...prev, [writerId]: isFollowing }));
    } catch (err) {
      console.error(err);
    }
  };

  // Scroll stories container
  const scrollStories = (direction) => {
    if (storiesRowRef.current) {
      const { scrollLeft, clientWidth } = storiesRowRef.current;
      const scrollTo = direction === 'left' ? scrollLeft - 300 : scrollLeft + 300;
      storiesRowRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  // Format date representation
  const formatTimeAgo = (dateStr) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  // Submit discussion
  const handlePostDiscussion = (e) => {
    e.preventDefault();
    if (!user) {
      alert("Sign in to share a topic.");
      return;
    }
    if (!newTitle.trim() || !newContent.trim()) {
      alert("Please fill in both a title and topic details.");
      return;
    }

    setIsPosting(true);
    const newDisc = {
      discussionId: `disc-${Math.random().toString(36).substring(2, 9)}`,
      title: newTitle.trim(),
      content: newContent.trim(),
      category: newCategory,
      writerId: user.uid,
      writerName: user.name,
      writerAvatar: user.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      likes: 0,
      likedBy: [],
      replies: 0,
      views: 1,
      createdAt: new Date().toISOString()
    };

    const updatedDisc = [newDisc, ...discussions];
    localStorage.setItem('bv_discussions', JSON.stringify(updatedDisc));
    setDiscussions(updatedDisc);

    // Reset Form
    setNewTitle('');
    setNewContent('');
    setNewCategory('General');
    setIsPosting(false);
  };

  // Like Discussion
  const handleLikeDiscussion = (discId) => {
    if (!user) {
      alert("Sign in to like discussions.");
      return;
    }

    const updated = discussions.map(disc => {
      if (disc.discussionId === discId) {
        const likedBy = disc.likedBy || [];
        const userIndex = likedBy.indexOf(user.uid);
        let likes = disc.likes || 0;
        
        if (userIndex !== -1) {
          // Unlike
          likedBy.splice(userIndex, 1);
          likes = Math.max(0, likes - 1);
        } else {
          // Like
          likedBy.push(user.uid);
          likes += 1;
        }

        return { ...disc, likes, likedBy };
      }
      return disc;
    });

    localStorage.setItem('bv_discussions', JSON.stringify(updated));
    setDiscussions(updated);
  };

  // Join Local Challenge from sidebar preview
  const handleJoinLocalChallenge = (challengeId) => {
    if (!user) {
      alert("Please sign in to join community challenges!");
      return;
    }
    const updatedJoined = { ...localJoined, [challengeId]: true };
    setLocalJoined(updatedJoined);
    localStorage.setItem(`bv_joined_challenges_${user?.uid || 'guest'}`, JSON.stringify(updatedJoined));

    const updatedCh = communityChallenges.map(ch => {
      if (ch.id === challengeId) {
        return { ...ch, participants: ch.participants + 1 };
      }
      return ch;
    });
    setCommunityChallenges(updatedCh);
    localStorage.setItem('bv_challenges', JSON.stringify(updatedCh));
    setChallengeEntries(prev => prev + 1);
  };

  // Vote in Poll
  const handleVotePoll = (pollId, optionIndex) => {
    if (!user) {
      alert("Please sign in to vote in community polls!");
      return;
    }
    if (votedPolls[pollId] !== undefined) {
      alert("You have already voted in this poll!");
      return;
    }

    // Update poll votes in state
    const updatedPolls = polls.map(p => {
      if (p.id === pollId) {
        const options = p.options.map((opt, idx) => {
          if (idx === optionIndex) {
            return { ...opt, votes: opt.votes + 1 };
          }
          return opt;
        });
        return { ...p, options };
      }
      return p;
    });

    localStorage.setItem('bv_polls', JSON.stringify(updatedPolls));
    setPolls(updatedPolls);

    // Save voted state locally for user
    const updatedVotes = { ...votedPolls, [pollId]: optionIndex };
    localStorage.setItem(`bv_voted_polls_${user.uid}`, JSON.stringify(updatedVotes));
    setVotedPolls(updatedVotes);
  };

  // Join Circle / Group
  const handleJoinGroup = (groupId) => {
    if (!user) {
      alert("Please sign in to join community circles!");
      return;
    }

    const isMember = joinedGroups[groupId];
    
    // Toggle state
    const updatedJoined = { ...joinedGroups, [groupId]: !isMember };
    localStorage.setItem(`bv_joined_groups_${user.uid}`, JSON.stringify(updatedJoined));
    setJoinedGroups(updatedJoined);

    // Update member counts in storage
    const updatedGroups = groups.map(g => {
      if (g.id === groupId) {
        const membersCount = g.membersCount + (isMember ? -1 : 1);
        return { ...g, membersCount };
      }
      return g;
    });
    localStorage.setItem('bv_groups', JSON.stringify(updatedGroups));
    setGroups(updatedGroups);
  };

  // Register for upcoming event
  const handleRegisterEvent = (eventId) => {
    if (!user) {
      alert("Please sign in to register for community events!");
      return;
    }
    const registered = eventsRegistered[eventId];
    const updated = { ...eventsRegistered, [eventId]: !registered };
    setEventsRegistered(updated);
    
    if (!registered) {
      alert("Subscription confirmed! We have sent a reminder link to your notifications inbox.");
    }
  };

  // Helper values for rankings
  const topGroupsRanking = [...groups].sort((a, b) => b.membersCount - a.membersCount);
  const trendingTopicsRanking = [
    { name: 'AI Engineering', blogs: 18, discussions: 32, growth: '+28%' },
    { name: 'Clean Architecture', blogs: 14, discussions: 28, growth: '+15%' },
    { name: 'Career Resilience', blogs: 12, discussions: 21, growth: '+12%' },
    { name: 'Digital Decluttering', blogs: 9, discussions: 14, growth: '+8%' },
    { name: 'Rajasthan Vagabond', blogs: 6, discussions: 9, growth: '+5%' }
  ];
  const activeContributorsRanking = [
    { name: 'Vikram Desai', type: 'Solutions Contributor', score: 940, avatar: 'https://images.unsplash.com/photo-1500048993953-d23a436266cf?w=80&auto=format&fit=crop&q=80' },
    { name: 'Sophia Carter', type: 'Discussion Moderator', score: 870, avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&auto=format&fit=crop&q=80' },
    { name: 'Elena Vance', type: 'AI Mentor', score: 820, avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=80' },
    { name: 'Karan Malhotra', type: 'Career Consultant', score: 790, avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=80&auto=format&fit=crop&q=80' }
  ];

  return (
    <div style={{ paddingBottom: '5rem' }}>
      
      {/* ═══════════════════════════════════════════════════════ */}
      {/* HERO BANNER SECTION                                   */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section style={{
        padding: '4rem 0 3rem',
        background: 'radial-gradient(circle at 50% 10%, rgba(59, 130, 246, 0.15), transparent 60%), var(--hero-gradient)',
        borderBottom: '1px solid var(--border-color)',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute', top: '-10%', left: '15%', width: '300px', height: '300px',
          borderRadius: '50%', background: 'var(--primary-light)', filter: 'blur(80px)', opacity: 0.5, pointerEvents: 'none'
        }} />
        <div style={{
          position: 'absolute', bottom: '-15%', right: '10%', width: '350px', height: '350px',
          borderRadius: '50%', background: 'rgba(34, 211, 238, 0.1)', filter: 'blur(90px)', opacity: 0.4, pointerEvents: 'none'
        }} />

        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <span className="badge badge-primary" style={{ marginBottom: '1rem', letterSpacing: '2px', fontSize: '0.75rem' }}>
            <Users size={12} style={{ marginRight: '4px' }} /> MEMBER HUB
          </span>
          <h1 className="section-heading" style={{
            fontSize: 'clamp(2.2rem, 5vw, 3.5rem)',
            background: 'linear-gradient(135deg, var(--text-primary), var(--accent-cyan))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '-1.5px',
            marginBottom: '0.75rem'
          }}>
            Welcome to the BlogVerse Community
          </h1>
          <p style={{
            color: 'var(--text-secondary)',
            fontSize: 'clamp(0.95rem, 2.5vw, 1.15rem)',
            maxWidth: '680px',
            margin: '0 auto 2.5rem',
            lineHeight: 1.6
          }}>
            Connect directly with leading writers, engage in technical Q&As, vote on community picks, and submit articles to weekly creators' challenges.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <a href="#discussions-list" className="btn btn-primary" style={{ gap: '0.5rem', borderRadius: '25px', padding: '0.65rem 1.5rem' }}>
              <MessageSquare size={16} /> Join Discussions
            </a>
            <a href="#polls-section" className="btn btn-secondary" style={{ gap: '0.5rem', borderRadius: '25px', padding: '0.65rem 1.5rem', border: '1px solid var(--border-color)' }}>
              <ThumbsUp size={16} /> Community Polls
            </a>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* COMMUNITY STATS STRIP                                  */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section className="container" style={{ marginTop: '-2rem', position: 'relative', zIndex: 10 }}>
        <div className="glass" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '2rem',
          padding: '1.75rem 2rem',
          borderRadius: '24px',
          border: '1px solid var(--border-color)',
          textAlign: 'center',
          boxShadow: 'var(--shadow-lg)'
        }}>
          <div>
            <h3 style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--primary)', fontFamily: 'var(--font-heading)' }}>
              {writers.length > 0 ? (writers.length + 1420).toLocaleString() : '1,424'}
            </h3>
            <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: '0.25rem' }}>
              Total Members
            </p>
          </div>
          <div style={{ borderLeft: '1px solid var(--border-color)' }} className="stat-border-responsive">
            <h3 style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--accent-purple)', fontFamily: 'var(--font-heading)' }}>
              {discussions.length}
            </h3>
            <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: '0.25rem' }}>
              Active Discussions
            </p>
          </div>
          <div style={{ borderLeft: '1px solid var(--border-color)' }} className="stat-border-responsive">
            <h3 style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--accent-cyan)', fontFamily: 'var(--font-heading)' }}>
              {challengeEntries}
            </h3>
            <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: '0.25rem' }}>
              Challenge Submissions
            </p>
          </div>
          <div style={{ borderLeft: '1px solid var(--border-color)' }} className="stat-border-responsive">
            <h3 style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--success)', fontFamily: 'var(--font-heading)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--success)', display: 'inline-block' }} />
              45
            </h3>
            <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: '0.25rem' }}>
              Writers Online
            </p>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* WRITER STORIES                                         */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section className="container" style={{ marginTop: '3.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <div>
            <h2 className="section-heading" style={{ fontSize: '1.35rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Flame size={18} style={{ color: 'var(--accent-purple)' }} />
              Writer Stories
            </h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Click a writer profile to see what they are working on</p>
          </div>
          
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button onClick={() => scrollStories('left')} className="btn btn-secondary" style={{ padding: '0.4rem', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border-color)' }}>
              <ChevronLeft size={16} />
            </button>
            <button onClick={() => scrollStories('right')} className="btn btn-secondary" style={{ padding: '0.4rem', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border-color)' }}>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <div 
          ref={storiesRowRef}
          style={{
            display: 'flex',
            gap: '1.5rem',
            overflowX: 'auto',
            padding: '0.5rem 0.25rem 1.25rem',
            scrollbarWidth: 'none',
            scrollBehavior: 'smooth'
          }}
          className="stories-scrollbar-hidden"
        >
          {writerStories.map(story => (
            <div 
              key={story.id} 
              onClick={() => setActiveStory(story)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                cursor: 'pointer',
                flexShrink: 0,
                textAlign: 'center',
                width: '80px',
                transition: 'transform 0.2s'
              }}
              onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
            >
              <div style={{
                position: 'relative',
                padding: '3px',
                borderRadius: '50%',
                background: 'linear-gradient(220deg, #3b82f6, #8b5cf6, #22d3ee)',
                boxShadow: '0 4px 12px rgba(139, 92, 246, 0.25)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '68px',
                height: '68px'
              }}>
                <img 
                  src={story.writerAvatar} 
                  alt={story.writerName}
                  style={{
                    borderRadius: '50%',
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    border: '3px solid var(--bg-primary)'
                  }}
                />
                
                <div style={{
                  position: 'absolute',
                  bottom: '-2px',
                  right: '-2px',
                  backgroundColor: 'var(--primary)',
                  borderRadius: '50%',
                  width: '18px',
                  height: '18px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
                  border: '1.5px solid var(--bg-primary)'
                }}>
                  <Sparkles size={10} style={{ color: '#ffffff' }} />
                </div>
              </div>
              
              <span style={{
                fontSize: '0.72rem',
                fontWeight: 600,
                marginTop: '0.5rem',
                color: 'var(--text-secondary)',
                width: '100%',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}>
                {story.writerName.split(' ')[0]}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* COMMUNITY POLLS SECTION                                */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section id="polls-section" className="container" style={{ marginTop: '3rem' }}>
        <div style={{ marginBottom: '1.75rem' }}>
          <h2 className="section-heading" style={{ fontSize: '1.4rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ThumbsUp size={20} className="text-primary" />
            Community Polls
          </h2>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Vote on ideas, trends, and topics shaping the BlogVerse community.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '1.5rem'
        }}>
          {polls.map(poll => {
            const hasVoted = votedPolls[poll.id] !== undefined;
            const totalVotes = poll.options.reduce((acc, opt) => acc + opt.votes, 0);

            return (
              <div 
                key={poll.id} 
                className="glass" 
                style={{
                  padding: '1.5rem',
                  borderRadius: '16px',
                  border: '1px solid var(--border-color)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1rem',
                  boxShadow: 'var(--shadow-sm)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge badge-secondary" style={{ fontSize: '0.65rem' }}>{poll.category}</span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>{poll.timeLeft}</span>
                </div>

                <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0, lineHeight: 1.4, height: '44px', overflow: 'hidden' }}>
                  {poll.question}
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
                  {poll.options.map((opt, idx) => {
                    const pct = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;
                    const isSelected = votedPolls[poll.id] === idx;
                    
                    return (
                      <div key={idx} style={{ position: 'relative', width: '100%' }}>
                        {hasVoted ? (
                          // Post-voting results layout
                          <div style={{
                            position: 'relative',
                            width: '100%',
                            padding: '0.6rem 1rem',
                            borderRadius: '10px',
                            border: isSelected ? '1px solid var(--primary)' : '1px solid var(--border-color)',
                            backgroundColor: 'var(--bg-tertiary)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            fontSize: '0.8rem',
                            fontWeight: isSelected ? 700 : 500,
                            overflow: 'hidden',
                            zIndex: 1
                          }}>
                            {/* Animated Result Progress overlay */}
                            <div style={{
                              position: 'absolute',
                              top: 0,
                              left: 0,
                              bottom: 0,
                              width: `${pct}%`,
                              backgroundColor: isSelected ? 'var(--primary-light)' : 'rgba(255, 255, 255, 0.03)',
                              zIndex: -1,
                              transition: 'width 1s ease-out'
                            }} />
                            <span style={{ color: 'var(--text-primary)', zIndex: 2 }}>{opt.label}</span>
                            <span style={{ color: isSelected ? 'var(--primary)' : 'var(--text-secondary)', zIndex: 2 }}>
                              {pct}% ({opt.votes})
                            </span>
                          </div>
                        ) : (
                          // Pre-voting options layout
                          <button
                            onClick={() => handleVotePoll(poll.id, idx)}
                            disabled={poll.status === 'closed'}
                            style={{
                              width: '100%',
                              textAlign: 'left',
                              padding: '0.6rem 1rem',
                              borderRadius: '10px',
                              border: '1px solid var(--border-color)',
                              backgroundColor: 'var(--bg-secondary)',
                              color: 'var(--text-secondary)',
                              fontSize: '0.8rem',
                              fontWeight: 600,
                              cursor: poll.status === 'closed' ? 'not-allowed' : 'pointer',
                              transition: 'all 0.2s'
                            }}
                            className="poll-option-btn"
                          >
                            {opt.label}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '0.72rem',
                  color: 'var(--text-muted)',
                  marginTop: '0.5rem',
                  borderTop: '1px solid var(--border-color)',
                  paddingTop: '0.75rem'
                }}>
                  <span>{totalVotes} total votes</span>
                  <span style={{ 
                    fontWeight: 700, 
                    color: poll.status === 'closed' ? 'var(--text-muted)' : 'var(--success)',
                    textTransform: 'uppercase'
                  }}>
                    {poll.status}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* COMMUNITY ANNOUNCEMENTS                                */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section className="container" style={{ marginTop: '4rem' }}>
        <div style={{ marginBottom: '1.75rem' }}>
          <h2 className="section-heading" style={{ fontSize: '1.4rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Newspaper size={20} className="text-primary" />
            Community Announcements
          </h2>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Stay updated with BlogVerse features, writing challenges, creator updates, and platform improvements.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '1.5rem'
        }}>
          {ANNOUNCEMENTS.map(ann => (
            <div 
              key={ann.id} 
              className="glass" 
              style={{
                padding: '1.5rem',
                borderRadius: '16px',
                border: '1px solid var(--border-color)',
                boxShadow: `0 4px 15px ${ann.glow || 'rgba(0,0,0,0.1)'}`,
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
                transition: 'transform 0.2s'
              }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-3px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge badge-primary" style={{ fontSize: '0.62rem', letterSpacing: '0.5px' }}>{ann.type}</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>{ann.date}</span>
              </div>
              <h3 style={{ fontSize: '0.98rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
                {ann.title}
              </h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.4, margin: 0 }}>
                {ann.description}
              </p>
              <button 
                onClick={() => alert("Announcement details view is coming in next release!")}
                style={{ 
                  background: 'none', border: 'none', padding: 0, color: 'var(--primary)', 
                  fontSize: '0.75rem', fontWeight: 700, display: 'flex', alignItems: 'center', 
                  gap: '0.2rem', cursor: 'pointer', marginTop: 'auto', alignSelf: 'flex-start'
                }}
              >
                Read Announcement <ArrowRight size={12} />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* SPLIT LAYOUT: DISCUSSIONS & CHALLENGES                  */}
      {/* ═══════════════════════════════════════════════════════ */}
      <div className="container" style={{ marginTop: '4rem' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1.8fr 1fr',
          gap: '2.5rem'
        }} className="community-main-grid">
          
          {/* LEFT SIDE: DISCUSSION ZONE */}
          <div id="discussions-list">
            
            {/* Post Discussion Input Form */}
            <div className="glass" style={{
              padding: '2rem',
              borderRadius: '20px',
              border: '1px solid var(--border-color)',
              marginBottom: '2.5rem',
              boxShadow: 'var(--shadow-sm)'
            }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <PlusCircle size={18} style={{ color: 'var(--primary)' }} />
                Start a New Discussion
              </h2>
              
              {user ? (
                <form onSubmit={handlePostDiscussion} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '1rem' }} className="post-form-row">
                    <input 
                      type="text" 
                      placeholder="Title of your discussion..." 
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      style={{
                        padding: '0.65rem 1rem',
                        borderRadius: '10px',
                        border: '1px solid var(--border-color)',
                        backgroundColor: 'var(--bg-tertiary)',
                        color: 'var(--text-primary)',
                        fontSize: '0.88rem',
                        outline: 'none'
                      }}
                      required
                    />
                    
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      style={{
                        padding: '0.65rem 1rem',
                        borderRadius: '10px',
                        border: '1px solid var(--border-color)',
                        backgroundColor: 'var(--bg-tertiary)',
                        color: 'var(--text-secondary)',
                        fontSize: '0.88rem',
                        fontWeight: 600,
                        outline: 'none',
                        cursor: 'pointer'
                      }}
                    >
                      {DISCUSSION_CATEGORIES.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                  
                  <textarea 
                    placeholder="Details about what you want to discuss, ask, or share..."
                    rows={4}
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    style={{
                      padding: '0.75rem 1rem',
                      borderRadius: '10px',
                      border: '1px solid var(--border-color)',
                      backgroundColor: 'var(--bg-tertiary)',
                      color: 'var(--text-primary)',
                      fontSize: '0.88rem',
                      outline: 'none',
                      resize: 'vertical',
                      fontFamily: 'inherit'
                    }}
                    required
                  />
                  
                  <button 
                    type="submit" 
                    disabled={isPosting}
                    className="btn btn-primary"
                    style={{ alignSelf: 'flex-end', gap: '0.4rem', borderRadius: '15px', padding: '0.5rem 1.25rem' }}
                  >
                    <Send size={14} />
                    {isPosting ? 'Posting...' : 'Post Topic'}
                  </button>
                </form>
              ) : (
                <div style={{
                  padding: '1.5rem',
                  borderRadius: '12px',
                  backgroundColor: 'var(--bg-tertiary)',
                  textAlign: 'center',
                  border: '1px dashed var(--border-color)'
                }}>
                  <HelpCircle size={32} style={{ color: 'var(--text-muted)', marginBottom: '0.5rem', opacity: 0.6 }} />
                  <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    Have something to share? Please sign in to join community discussions.
                  </p>
                </div>
              )}
            </div>

            {/* Discussions Feed */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 className="section-heading" style={{ fontSize: '1.3rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <MessageCircle size={18} style={{ color: 'var(--primary)' }} />
                  Active Topics & Debates
                </h2>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>{discussions.length} threads</span>
              </div>

              {loading ? (
                <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-muted)' }}>
                  <h4>Loading active discussions...</h4>
                </div>
              ) : discussions.length > 0 ? (
                discussions.map(disc => {
                  const hasLiked = user && (disc.likedBy || []).includes(user.uid);
                  const colors = CATEGORY_COLORS[disc.category] || { text: 'var(--text-secondary)', bg: 'var(--bg-tertiary)' };
                  
                  return (
                    <div 
                      key={disc.discussionId}
                      className="glass"
                      style={{
                        padding: '1.75rem',
                        borderRadius: '20px',
                        border: '1px solid var(--border-color)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '1rem',
                        transition: 'transform 0.2s',
                        boxShadow: 'var(--shadow-sm)'
                      }}
                      onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                      onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <img 
                            src={disc.writerAvatar} 
                            alt={disc.writerName}
                            style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '50%',
                              objectFit: 'cover'
                            }}
                          />
                          <div>
                            <span style={{ fontSize: '0.85rem', fontWeight: 700, display: 'block' }}>{disc.writerName}</span>
                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>
                              {formatTimeAgo(disc.createdAt)}
                            </span>
                          </div>
                        </div>

                        <span style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          padding: '0.3rem 0.75rem',
                          borderRadius: '8px',
                          color: colors.text,
                          backgroundColor: colors.bg
                        }}>
                          {disc.category}
                        </span>
                      </div>

                      <div>
                        <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '0.5rem', color: 'var(--text-primary)', lineHeight: 1.4 }}>
                          {disc.title}
                        </h3>
                        <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5, whiteSpace: 'pre-line' }}>
                          {disc.content}
                        </p>
                      </div>

                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        paddingTop: '0.75rem',
                        borderTop: '1px solid var(--border-color)',
                        marginTop: '0.25rem'
                      }}>
                        <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
                          <button
                            onClick={() => handleLikeDiscussion(disc.discussionId)}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.4rem',
                              border: 'none',
                              background: 'none',
                              color: hasLiked ? 'var(--primary)' : 'var(--text-secondary)',
                              cursor: 'pointer',
                              fontSize: '0.8rem',
                              fontWeight: 700,
                              padding: '0.2rem 0.5rem',
                              borderRadius: '8px',
                              transition: 'all 0.2s',
                              backgroundColor: hasLiked ? 'var(--primary-light)' : 'transparent'
                            }}
                            className="like-disc-btn"
                          >
                            <ThumbsUp size={14} fill={hasLiked ? "currentColor" : "none"} />
                            <span>{disc.likes || 0} Likes</span>
                          </button>

                          <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 600 }}>
                            <MessageCircle size={14} />
                            <span>{disc.replies || 0} Replies</span>
                          </span>

                          <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 600 }}>
                            <Eye size={14} />
                            <span>{disc.views || 0} Views</span>
                          </span>
                        </div>

                        <button 
                          onClick={() => alert("Discussion reply overlays are coming soon!")}
                          className="btn btn-secondary btn-sm"
                          style={{ fontSize: '0.75rem', gap: '0.2rem', padding: '0.3rem 0.7rem', borderRadius: '12px' }}
                        >
                          Reply <ArrowRight size={12} />
                        </button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="glass" style={{ padding: '3rem', textAlign: 'center', borderRadius: '16px' }}>
                  <p style={{ color: 'var(--text-muted)', margin: 0 }}>No discussions found. Start one above!</p>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT SIDE: WEEKLY CHALLENGE & OTHER QUICK MODULES */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            
            {/* 1. Weekly Writing Challenges */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Award size={18} style={{ color: 'var(--primary)' }} />
                  Writing Challenges
                </h3>
                <Link 
                  to="/community/challenges" 
                  style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--primary)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '2px' }}
                >
                  Explore Challenges →
                </Link>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {communityChallenges.filter(ch => ch.status === 'active').slice(0, 3).map(challenge => {
                  const isJoined = localJoined[challenge.id];
                  return (
                    <div 
                      key={challenge.id} 
                      className="glass" 
                      style={{
                        padding: '1.5rem',
                        borderRadius: '20px',
                        border: '1px solid var(--border-color)',
                        position: 'relative',
                        overflow: 'hidden',
                        boxShadow: 'var(--shadow-sm)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.75rem'
                      }}
                    >
                      <div style={{
                        position: 'absolute', top: 0, left: 0, right: 0, height: '3px',
                        background: 'linear-gradient(90deg, var(--primary), var(--accent-cyan))'
                      }} />

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className="badge badge-primary" style={{ fontSize: '0.6rem' }}>
                          {challenge.category}
                        </span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                          {challenge.participants} joined
                        </span>
                      </div>

                      <div>
                        <h4 style={{ fontSize: '0.98rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
                          {challenge.title}
                        </h4>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.4, margin: '4px 0 0', height: '40px', overflow: 'hidden' }}>
                          {challenge.description}
                        </p>
                      </div>

                      <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.4rem',
                        padding: '0.6rem 0.8rem',
                        backgroundColor: 'var(--bg-tertiary)',
                        borderRadius: '10px',
                        fontSize: '0.72rem',
                        border: '1px solid var(--border-color)'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: 'var(--text-muted)' }}>Reward:</span>
                          <span style={{ fontWeight: 700, color: 'var(--warning)' }}>{challenge.rewardBadge}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: 'var(--text-muted)' }}>Difficulty:</span>
                          <span style={{ fontWeight: 700, color: 'var(--accent-cyan)' }}>{challenge.difficulty}</span>
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '0.5rem', marginTop: '0.25rem' }}>
                        {isJoined ? (
                          <div style={{
                            padding: '0.4rem',
                            borderRadius: '8px',
                            backgroundColor: 'var(--success-light)',
                            color: 'var(--success)',
                            fontWeight: 800,
                            fontSize: '0.75rem',
                            textAlign: 'center',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.2rem'
                          }}>
                            <Check size={12} /> Joined
                          </div>
                        ) : (
                          <button 
                            onClick={() => handleJoinLocalChallenge(challenge.id)}
                            className="btn btn-primary btn-sm"
                            style={{ borderRadius: '8px', fontSize: '0.75rem', padding: '0.4rem 0' }}
                          >
                            Join Challenge
                          </button>
                        )}
                        <Link 
                          to="/community/challenges" 
                          className="btn btn-secondary btn-sm"
                          style={{ borderRadius: '8px', fontSize: '0.75rem', border: '1px solid var(--border-color)', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        >
                          Explore
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 2. Community Picks */}
            <div className="glass" style={{
              padding: '2rem',
              borderRadius: '24px',
              border: '1px solid var(--border-color)',
              boxShadow: 'var(--shadow-md)'
            }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Sparkles size={16} style={{ color: 'var(--accent-cyan)' }} />
                Community Picks
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {blogs.map(blog => (
                  <Link 
                    key={blog.blogId} 
                    to={`/blog/${blog.slug}`}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.25rem',
                      color: 'inherit',
                      paddingBottom: '0.75rem',
                      borderBottom: '1px solid var(--border-color)'
                    }}
                    className="title-hover"
                  >
                    <span style={{ fontSize: '0.72rem', color: 'var(--primary)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      {blog.category}
                    </span>
                    <span style={{ fontSize: '0.88rem', fontWeight: 800, lineHeight: 1.3 }} className="pick-title-link">
                      {blog.title}
                    </span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      By {blog.author?.name || 'Unknown Writer'} • {blog.readTime || 4} min read
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            {/* 3. Reader Reviews */}
            <div className="glass" style={{
              padding: '2rem',
              borderRadius: '24px',
              border: '1px solid var(--border-color)',
              boxShadow: 'var(--shadow-md)'
            }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Star size={16} style={{ color: 'var(--warning)' }} />
                Reader Reviews
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', gap: '2px', color: 'var(--warning)' }}>
                    <Star size={12} fill="currentColor" />
                    <Star size={12} fill="currentColor" />
                    <Star size={12} fill="currentColor" />
                    <Star size={12} fill="currentColor" />
                    <Star size={12} fill="currentColor" />
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontStyle: 'italic', margin: 0, lineHeight: 1.4 }}>
                    "The coding tips in Alex's clean code article were a lifesaver. I immediately implemented the naming standard in my internship project."
                  </p>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                    - Riya S. on <Link to="/blog/why-clean-code-matters-in-real-projects" style={{ color: 'var(--primary)' }}>Clean Code Matters</Link>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* COMMUNITY GROUPS / CIRCLES                              */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section className="container" style={{ marginTop: '4rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 className="section-heading" style={{ fontSize: '1.4rem', display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
              <Users size={20} className="text-primary" />
              Community Groups & Circles
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: '4px 0 0' }}>
              Join topic-based circles, meet writers, discover discussions, and grow with creators who share your interests.
            </p>
          </div>
          <Link 
            to="/community/groups" 
            className="btn btn-secondary" 
            style={{ borderRadius: '20px', padding: '0.5rem 1.25rem', fontSize: '0.82rem', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
          >
            Explore Groups <ArrowRight size={14} />
          </Link>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '1.5rem'
        }}>
          {groups.slice(0, 4).map(group => {
            const isMember = joinedGroups[group.id];
            
            // Map group avatars dynamically
            const memberAvatars = group.memberIds.map(mId => {
              const writerObj = writers.find(w => w.uid === mId);
              return writerObj ? writerObj.photoURL : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80';
            });

            return (
              <div 
                key={group.id} 
                className="glass" 
                style={{
                  padding: '1.75rem',
                  borderRadius: '20px',
                  border: '1px solid var(--border-color)',
                  background: group.bg || 'var(--bg-secondary)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1rem',
                  boxShadow: 'var(--shadow-sm)',
                  transition: 'transform 0.28s ease'
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = 'var(--shadow-lg)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'var(--shadow-sm)'; }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge badge-primary" style={{ fontSize: '0.62rem' }}>{group.category}</span>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                    {group.weeklyPosts} posts/wk
                  </span>
                </div>

                <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0 }}>{group.name}</h3>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.4, margin: 0, height: '56px', overflow: 'hidden' }}>
                  {group.description}
                </p>

                {/* Micro Stats panel inside circle card */}
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  backgroundColor: 'rgba(0,0,0,0.15)',
                  padding: '0.6rem 0.8rem',
                  borderRadius: '10px',
                  fontSize: '0.72rem',
                  color: 'var(--text-secondary)',
                  fontWeight: 600,
                  marginTop: '0.25rem'
                }}>
                  <span>Members: <strong>{group.membersCount}</strong></span>
                  <span>Active Threads: <strong>{group.activeDiscussions}</strong></span>
                </div>

                {/* Overlapping member avatars list */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
                  <div style={{ display: 'flex', marginLeft: '6px' }}>
                    {memberAvatars.slice(0, 4).map((url, index) => (
                      <img 
                        key={index}
                        src={url}
                        alt="Member"
                        style={{
                          width: '24px',
                          height: '24px',
                          borderRadius: '50%',
                          objectFit: 'cover',
                          border: '2px solid var(--bg-secondary)',
                          marginLeft: index === 0 ? 0 : '-8px'
                        }}
                      />
                    ))}
                  </div>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                    {group.memberIds.length > 4 ? `+${group.membersCount - 4} others` : 'Active circle'}
                  </span>
                </div>

                {/* Action Buttons Row */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginTop: '0.5rem' }}>
                  <button
                    onClick={() => handleJoinGroup(group.id)}
                    className={isMember ? 'btn btn-secondary btn-sm' : 'btn btn-primary btn-sm'}
                    style={{ borderRadius: '12px', fontSize: '0.78rem', gap: '0.25rem' }}
                  >
                    {isMember ? <Check size={12} /> : <PlusCircle size={12} />}
                    {isMember ? 'Joined' : 'Join'}
                  </button>
                  <button
                    onClick={() => navigate(`/community/groups/${group.slug}`)}
                    className="btn btn-secondary btn-sm"
                    style={{ borderRadius: '12px', fontSize: '0.78rem', border: '1px solid var(--border-color)' }}
                  >
                    View Circle
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* BLOGVERSE BADGES & ACHIEVEMENTS                       */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section className="container" style={{ marginTop: '4rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 className="section-heading" style={{ fontSize: '1.4rem', display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
              <Award size={22} className="text-primary" />
              BlogVerse Badges & Achievements
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: '4px 0 0' }}>
              Celebrate writer milestones, creator growth, reader engagement, and community contributions.
            </p>
          </div>
          <Link 
            to="/community/badges" 
            className="btn btn-secondary" 
            style={{ borderRadius: '20px', padding: '0.5rem 1.25rem', fontSize: '0.82rem', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
          >
            Explore More Badges <ArrowRight size={14} />
          </Link>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
          gap: '1.25rem'
        }}>
          {BADGES.slice(0, 8).map(badge => {
            const hasProgress = badge.progress.current < badge.progress.target;
            const pct = Math.round((badge.progress.current / badge.progress.target) * 100);

            // Icon Mapping Helper
            let iconElement = <Award size={20} />;
            if (badge.name.includes("Followers")) iconElement = <Users size={20} />;
            else if (badge.name.includes("Best Content")) iconElement = <Trophy size={20} />;
            else if (badge.name.includes(" Emerging")) iconElement = <TrendingUp size={20} />;
            else if (badge.name.includes("Active")) iconElement = <Zap size={20} />;
            else if (badge.name.includes("Commented")) iconElement = <MessageSquare size={20} />;
            else if (badge.name.includes("Liked")) iconElement = <Heart size={20} />;
            else if (badge.name.includes("Favorite")) iconElement = <Bookmark size={20} />;
            else if (badge.name.includes("Winner")) iconElement = <Crown size={20} />;
            else if (badge.name.includes("Helpful")) iconElement = <HelpCircle size={20} />;
            else if (badge.name.includes("Expert")) iconElement = <BookOpen size={20} />;
            else if (badge.name.includes("Trending Voice")) iconElement = <Flame size={20} />;

            return (
              <div
                key={badge.id}
                className="glass"
                style={{
                  padding: '1.25rem',
                  borderRadius: '16px',
                  border: `1px solid ${badge.unlocked ? badge.border : 'var(--border-color)'}`,
                  boxShadow: badge.unlocked ? `0 4px 15px rgba(245, 158, 11, 0.15)` : 'none',
                  opacity: badge.unlocked ? 1 : 0.7,
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.6rem'
                }}
              >
                {/* Rarity Ring Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{
                    width: '36px', height: '36px', borderRadius: '50%',
                    backgroundColor: badge.unlocked ? badge.color : 'rgba(255,255,255,0.03)',
                    color: badge.unlocked ? badge.border : 'var(--text-muted)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    border: `1.5px solid ${badge.unlocked ? badge.border : 'var(--border-color)'}`
                  }}>
                    {badge.unlocked ? iconElement : <Lock size={16} />}
                  </div>
                  
                  <span style={{ 
                    fontSize: '0.65rem', 
                    fontWeight: 800, 
                    color: badge.unlocked ? badge.border : 'var(--text-muted)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}>
                    {badge.rarity}
                  </span>
                </div>

                <div>
                  <h4 style={{ fontSize: '0.88rem', fontWeight: 800, margin: 0 }}>{badge.name}</h4>
                  <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', lineHeight: 1.3, marginTop: '2px', height: '32px', overflow: 'hidden' }}>
                    {badge.description}
                  </p>
                </div>

                {/* Progress bar or lock display */}
                {badge.unlocked ? (
                  <span style={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    color: 'var(--success)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.2rem',
                    marginTop: 'auto'
                  }}>
                    <Check size={12} /> Unlocked
                  </span>
                ) : (
                  <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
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
            );
          })}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* TAB-BASED COMMUNITY LEADERBOARDS                      */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section className="container" style={{ marginTop: '4rem' }}>
        <div style={{ marginBottom: '1.75rem' }}>
          <h2 className="section-heading" style={{ fontSize: '1.4rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Crown size={22} className="text-primary" />
            Community Leaderboards
          </h2>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            See who is trending across writers, groups, topics, and community activity.
          </p>
        </div>

        {/* Tabs Control Row */}
        <div style={{
          display: 'flex',
          gap: '0.5rem',
          overflowX: 'auto',
          paddingBottom: '0.75rem',
          borderBottom: '1px solid var(--border-color)',
          marginBottom: '2rem'
        }} className="leaderboard-tabs-bar">
          {[
            { id: 'writers', label: 'Top Writers' },
            { id: 'groups', label: 'Top Groups' },
            { id: 'topics', label: 'Trending Topics' },
            { id: 'blogs', label: 'Popular Blogs' },
            { id: 'contributors', label: 'Active Contributors' }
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

        {/* Tab Canvas Grid */}
        <div className="glass" style={{
          padding: '2rem',
          borderRadius: '24px',
          border: '1px solid var(--border-color)',
          boxShadow: 'var(--shadow-lg)'
        }}>
          {activeLeaderboardTab === 'writers' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {writers.slice(0, 5).map((writer, index) => {
                const isFirst = index === 0;
                const isSecond = index === 1;
                const isThird = index === 2;
                let highlightStyle = {};
                let rankLabel = `#${index + 1}`;
                
                if (isFirst) {
                  highlightStyle = { border: '1px solid rgba(245, 158, 11, 0.45)', boxShadow: '0 0 15px rgba(245, 158, 11, 0.15)', background: 'linear-gradient(to right, rgba(245, 158, 11, 0.05), transparent)' };
                  rankLabel = '👑 #1 Gold';
                } else if (isSecond) {
                  highlightStyle = { border: '1px solid rgba(34, 211, 238, 0.35)', background: 'linear-gradient(to right, rgba(34, 211, 238, 0.03), transparent)' };
                  rankLabel = '🥈 #2 Silver';
                } else if (isThird) {
                  highlightStyle = { border: '1px solid rgba(167, 139, 250, 0.3)', background: 'linear-gradient(to right, rgba(167, 139, 250, 0.02), transparent)' };
                  rankLabel = '🥉 #3 Bronze';
                }

                return (
                  <div 
                    key={writer.uid} 
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '1rem 1.25rem',
                      borderRadius: '16px',
                      backgroundColor: 'rgba(0, 0, 0, 0.15)',
                      ...highlightStyle
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <span style={{ fontSize: '0.9rem', fontWeight: 800, width: '90px', color: isFirst ? 'var(--warning)' : isSecond ? 'var(--accent-cyan)' : isThird ? 'var(--accent-purple)' : 'var(--text-secondary)' }}>
                        {rankLabel}
                      </span>
                      <img 
                        src={writer.photoURL} 
                        alt={writer.name}
                        style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }}
                      />
                      <div>
                        <h4 style={{ fontSize: '0.95rem', fontWeight: 800, margin: 0 }}>{writer.name}</h4>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block' }}>
                          Popularity Rank: #{index + 1} Overall • {writer.expertise} Rank: #1 • Growth Score: +18%
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }} className="leaderboard-scores-row">
                      <div style={{ textAlign: 'center' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--primary)' }}>{writer.totalLikes || (1200 - index * 200)}</span>
                        <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 700 }}>Likes</span>
                      </div>
                      <div style={{ textAlign: 'center' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 800 }}>{writer.totalBlogs || 3}</span>
                        <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 700 }}>Blogs</span>
                      </div>
                      <button
                        onClick={() => handleFollowToggle(writer.uid)}
                        className={followedWriters[writer.uid] ? 'btn btn-secondary btn-sm' : 'btn btn-primary btn-sm'}
                        style={{ padding: '0.35rem 0.8rem', fontSize: '0.72rem', borderRadius: '12px' }}
                      >
                        {followedWriters[writer.uid] ? 'Following' : 'Follow'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeLeaderboardTab === 'groups' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {topGroupsRanking.slice(0, 5).map((group, index) => {
                const isFirst = index === 0;
                return (
                  <div 
                    key={group.id} 
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '1rem 1.25rem',
                      borderRadius: '16px',
                      backgroundColor: 'rgba(0, 0, 0, 0.15)',
                      border: isFirst ? '1px solid rgba(245, 158, 11, 0.4)' : 'none'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <span style={{ fontSize: '1rem', fontWeight: 900, color: isFirst ? 'var(--warning)' : 'var(--text-secondary)' }}>
                        #{index + 1}
                      </span>
                      <div>
                        <h4 style={{ fontSize: '0.95rem', fontWeight: 800, margin: 0 }}>{group.name}</h4>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Category: {group.category}</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                      <div style={{ textAlign: 'center' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 800 }}>{group.membersCount}</span>
                        <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 700 }}>Members</span>
                      </div>
                      <div style={{ textAlign: 'center' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 800 }}>{group.weeklyPosts}</span>
                        <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 700 }}>Posts/Wk</span>
                      </div>
                      <button
                        onClick={() => handleJoinGroup(group.id)}
                        className={joinedGroups[group.id] ? 'btn btn-secondary btn-sm' : 'btn btn-primary btn-sm'}
                        style={{ padding: '0.35rem 0.8rem', fontSize: '0.72rem', borderRadius: '12px' }}
                      >
                        {joinedGroups[group.id] ? 'Joined' : 'Join'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeLeaderboardTab === 'topics' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {trendingTopicsRanking.map((topic, index) => {
                const isFirst = index === 0;
                return (
                  <div 
                    key={index} 
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '1rem 1.25rem',
                      borderRadius: '16px',
                      backgroundColor: 'rgba(0, 0, 0, 0.15)',
                      border: isFirst ? '1px solid rgba(245, 158, 11, 0.4)' : 'none'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <span style={{ fontSize: '1rem', fontWeight: 900, color: isFirst ? 'var(--warning)' : 'var(--text-secondary)' }}>
                        #{index + 1}
                      </span>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: 800, margin: 0 }}>#{topic.name}</h4>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                      <div style={{ textAlign: 'center' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 800 }}>{topic.blogs}</span>
                        <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 700 }}>Blogs</span>
                      </div>
                      <div style={{ textAlign: 'center' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--success)' }}>{topic.growth}</span>
                        <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 700 }}>Growth</span>
                      </div>
                      <button
                        onClick={() => navigate(`/blogs?search=${encodeURIComponent(topic.name)}`)}
                        className="btn btn-secondary btn-sm"
                        style={{ padding: '0.35rem 0.8rem', fontSize: '0.72rem', borderRadius: '12px' }}
                      >
                        Explore Topic
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeLeaderboardTab === 'blogs' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {blogs.map((blog, index) => {
                const isFirst = index === 0;
                return (
                  <div 
                    key={blog.blogId} 
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '1rem 1.25rem',
                      borderRadius: '16px',
                      backgroundColor: 'rgba(0, 0, 0, 0.15)',
                      border: isFirst ? '1px solid rgba(245, 158, 11, 0.4)' : 'none'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexGrow: 1, minWidth: 0, marginRight: '1rem' }}>
                      <span style={{ fontSize: '1rem', fontWeight: 900, color: isFirst ? 'var(--warning)' : 'var(--text-secondary)' }}>
                        #{index + 1}
                      </span>
                      <div style={{ minWidth: 0 }}>
                        <h4 style={{ fontSize: '0.95rem', fontWeight: 800, margin: 0, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                          {blog.title}
                        </h4>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>By {blog.author?.name} • Category: {blog.category}</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', flexShrink: 0 }}>
                      <div style={{ textAlign: 'center' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--primary)' }}>{blog.viewsCount || 520}</span>
                        <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 700 }}>Views</span>
                      </div>
                      <div style={{ textAlign: 'center' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 800 }}>{blog.likesCount || 24}</span>
                        <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 700 }}>Likes</span>
                      </div>
                      <Link
                        to={`/blog/${blog.slug}`}
                        className="btn btn-secondary btn-sm"
                        style={{ padding: '0.35rem 0.8rem', fontSize: '0.72rem', borderRadius: '12px' }}
                      >
                        Read Blog
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeLeaderboardTab === 'contributors' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {activeContributorsRanking.map((userObj, index) => {
                const isFirst = index === 0;
                return (
                  <div 
                    key={index} 
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '1rem 1.25rem',
                      borderRadius: '16px',
                      backgroundColor: 'rgba(0, 0, 0, 0.15)',
                      border: isFirst ? '1px solid rgba(245, 158, 11, 0.4)' : 'none'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <span style={{ fontSize: '1rem', fontWeight: 900, color: isFirst ? 'var(--warning)' : 'var(--text-secondary)' }}>
                        #{index + 1}
                      </span>
                      <img 
                        src={userObj.avatar} 
                        alt={userObj.name}
                        style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }}
                      />
                      <div>
                        <h4 style={{ fontSize: '0.95rem', fontWeight: 800, margin: 0 }}>{userObj.name}</h4>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{userObj.type}</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                      <div style={{ textAlign: 'center' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--accent-cyan)' }}>{userObj.score}</span>
                        <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 700 }}>Activity Score</span>
                      </div>
                      <button
                        onClick={() => alert("Details about contribution badges is coming soon!")}
                        className="btn btn-secondary btn-sm"
                        style={{ padding: '0.35rem 0.8rem', fontSize: '0.72rem', borderRadius: '12px' }}
                      >
                        Profile Details
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* UPCOMING COMMUNITY EVENTS                               */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section className="container" style={{ marginTop: '4rem' }}>
        <div style={{ marginBottom: '1.75rem' }}>
          <h2 className="section-heading" style={{ fontSize: '1.4rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Clock size={22} className="text-primary" />
            Upcoming Community Events
          </h2>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Join writing sprints, topic weeks, blog review sessions, and creator challenges.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '1.5rem'
        }}>
          {EVENTS.map(event => {
            const isRegistered = eventsRegistered[event.id];

            return (
              <div 
                key={event.id}
                className="glass"
                style={{
                  padding: '1.5rem',
                  borderRadius: '18px',
                  border: '1px solid var(--border-color)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1rem',
                  boxShadow: 'var(--shadow-sm)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge badge-primary" style={{ fontSize: '0.62rem' }}>{event.type}</span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                    {event.category}
                  </span>
                </div>

                <div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>{event.title}</h3>
                  <span style={{ fontSize: '0.72rem', color: 'var(--primary)', fontWeight: 700, display: 'block', marginTop: '4px' }}>
                    {event.date}
                  </span>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.4, marginTop: '8px', marginBottom: 0, height: '48px', overflow: 'hidden' }}>
                    {event.description}
                  </p>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem', marginTop: 'auto' }}>
                  <div style={{ display: 'flex', marginLeft: '6px' }}>
                    {event.avatars.map((url, idx) => (
                      <img 
                        key={idx}
                        src={url}
                        alt="Participant"
                        style={{ width: '20px', height: '20px', borderRadius: '50%', border: '1.5px solid var(--bg-secondary)', marginLeft: idx === 0 ? 0 : '-6px' }}
                      />
                    ))}
                  </div>
                  <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                    {event.participants + (isRegistered ? 1 : 0)} participants
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '0.5rem' }}>
                  <button
                    onClick={() => handleRegisterEvent(event.id)}
                    className={isRegistered ? 'btn btn-secondary btn-sm' : 'btn btn-primary btn-sm'}
                    style={{ borderRadius: '10px', fontSize: '0.75rem' }}
                  >
                    {isRegistered ? 'Registered' : 'Join Event'}
                  </button>
                  <button
                    onClick={() => alert("Notification reminder has been added to your calendar.")}
                    className="btn btn-secondary btn-sm"
                    style={{ borderRadius: '10px', fontSize: '0.75rem', border: '1px solid var(--border-color)' }}
                  >
                    Remind Me
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* BOTTOM CALL TO ACTION                                 */}
      {/* ═══════════════════════════════════════════════════════ */}
      <section className="container" style={{ marginTop: '4.5rem' }}>
        <div className="glass" style={{
          padding: '3rem 2rem',
          borderRadius: '24px',
          border: '1px solid var(--border-color)',
          background: 'linear-gradient(135deg, rgba(36, 87, 230, 0.12), rgba(124, 58, 237, 0.08))',
          textAlign: 'center',
          boxShadow: 'var(--shadow-lg)'
        }}>
          <h2 className="section-heading" style={{ fontSize: '1.75rem', marginBottom: '0.75rem' }}>
            Ready to Share Your Voice?
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', maxWidth: '540px', margin: '0 auto 2rem', lineHeight: 1.6 }}>
            Publish your guides, build a community of followers, and inspire other creators. Join the network of BlogVerse writers.
          </p>
          <Link to="/write" className="btn btn-primary" style={{ gap: '0.5rem', borderRadius: '25px', padding: '0.65rem 1.5rem' }}>
            Start Writing on BlogVerse <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* BOTTOM MODAL FOR STORIES                              */}
      {/* ═══════════════════════════════════════════════════════ */}
      {activeStory && (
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
          zIndex: 999,
          padding: '1.5rem'
        }} onClick={() => setActiveStory(null)}>
          <div 
            className="glass"
            style={{
              width: '100%',
              maxWidth: '480px',
              borderRadius: '24px',
              border: '1px solid var(--border-color)',
              overflow: 'hidden',
              boxShadow: 'var(--shadow-xl)',
              animation: 'fadeIn 0.3s ease-out'
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ position: 'relative', height: '240px' }}>
              <img 
                src={activeStory.image} 
                alt={activeStory.title}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover'
                }}
              />
              <div style={{
                position: 'absolute', bottom: 0, left: 0, right: 0, height: '60%',
                background: 'linear-gradient(to top, rgba(11, 16, 32, 0.95), transparent)'
              }} />
              
              <span className="badge badge-primary" style={{
                position: 'absolute', top: '1rem', left: '1rem', fontSize: '0.65rem',
                boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
              }}>
                {activeStory.type}
              </span>

              <button 
                onClick={() => setActiveStory(null)}
                style={{
                  position: 'absolute', top: '1rem', right: '1rem',
                  backgroundColor: 'rgba(11, 16, 32, 0.7)', border: '1px solid var(--border-color)',
                  color: '#ffffff', borderRadius: '50%', width: '32px', height: '32px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', transition: 'background-color 0.2s'
                }}
                className="close-modal-btn"
              >
                <X size={16} />
              </button>
            </div>

            <div style={{ padding: '1.75rem', backgroundColor: 'var(--bg-secondary)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <img 
                    src={activeStory.writerAvatar} 
                    alt={activeStory.writerName}
                    style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '50%',
                      objectFit: 'cover',
                      border: '2px solid var(--primary)'
                    }}
                  />
                  <div>
                    <h4 style={{ fontSize: '0.9rem', fontWeight: 800, margin: 0 }}>{activeStory.writerName}</h4>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block' }}>{activeStory.time}</span>
                  </div>
                </div>

                <button
                  onClick={() => handleFollowToggle(activeStory.writerId)}
                  className={followedWriters[activeStory.writerId] ? 'btn btn-secondary btn-sm' : 'btn btn-primary btn-sm'}
                  style={{ padding: '0.3rem 0.8rem', fontSize: '0.75rem', borderRadius: '14px', gap: '0.2rem' }}
                >
                  {followedWriters[activeStory.writerId] ? <Check size={12} /> : <UserPlus size={12} />}
                  {followedWriters[activeStory.writerId] ? 'Following' : 'Follow'}
                </button>
              </div>

              <div style={{ marginBottom: '1.75rem' }}>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
                  {activeStory.title}
                </h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
                  {activeStory.message}
                </p>
              </div>

              {activeStory.relatedBlogSlug && (
                <div style={{
                  padding: '1rem',
                  borderRadius: '12px',
                  backgroundColor: 'var(--bg-tertiary)',
                  border: '1px solid var(--border-color)'
                }}>
                  <span style={{ fontSize: '0.68rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--primary)', display: 'block', marginBottom: '0.25rem' }}>
                    RECOMMENDED ARTICLE
                  </span>
                  <Link 
                    to={`/blog/${activeStory.relatedBlogSlug}`}
                    onClick={() => setActiveStory(null)}
                    style={{
                      fontSize: '0.9rem',
                      fontWeight: 800,
                      color: 'var(--text-primary)',
                      textDecoration: 'none',
                      lineHeight: 1.3,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '1rem'
                    }}
                    className="title-hover"
                  >
                    <span>Read related blog post</span>
                    <ArrowRight size={14} style={{ flexShrink: 0 }} />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Styled overrides for page features */}
      <style>{`
        .pick-title-link {
          transition: color 0.2s ease;
        }
        .title-hover:hover .pick-title-link {
          color: var(--primary) !important;
        }
        .like-disc-btn:hover {
          background-color: var(--primary-light) !important;
          color: var(--primary) !important;
        }
        .close-modal-btn:hover {
          background-color: var(--primary) !important;
          border-color: transparent !important;
        }
        .poll-option-btn:hover {
          border-color: var(--accent-cyan) !important;
          color: var(--text-primary) !important;
          box-shadow: 0 0 10px rgba(34, 211, 238, 0.2) !important;
        }
        .stories-scrollbar-hidden::-webkit-scrollbar {
          display: none;
        }
        @media (max-width: 768px) {
          .community-main-grid {
            grid-template-columns: 1fr !important;
            gap: 2rem !important;
          }
          .post-form-row {
            grid-template-columns: 1fr !important;
          }
          .stat-border-responsive {
            border-left: none !important;
            border-top: 1px solid var(--border-color);
            padding-top: 1rem;
          }
          .leaderboard-scores-row {
            gap: 0.75rem !important;
          }
        }
      `}</style>
      
      <BackToTop />
    </div>
  );
}
