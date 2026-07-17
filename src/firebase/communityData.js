// High-Fidelity Community Challenges & Badges Initial Mock Data

export const INITIAL_CHALLENGES = [
  {
    id: "challenge-ai-tool",
    title: "Explain One AI Tool",
    description: "Write a blog explaining one AI tool that can help students, developers, or creators work smarter.",
    category: "AI",
    status: "active",
    deadline: "This Week",
    participants: 128,
    rewardBadge: "AI Explorer",
    difficulty: "Beginner Friendly",
    submissionsCount: 46,
    winnerId: null
  },
  {
    id: "challenge-learning-journey",
    title: "Share Your Learning Journey",
    description: "Document your coding or academic learning path. Share what worked, what failed, and key advice.",
    category: "Education",
    status: "active",
    deadline: "Next Week",
    participants: 95,
    rewardBadge: "Emerging Writer",
    difficulty: "Beginner Friendly",
    submissionsCount: 31,
    winnerId: null
  },
  {
    id: "challenge-productivity-reset",
    title: "Productivity Reset Hacks",
    description: "Share the concrete changes you made to your physical or digital workspace that boosted your focus.",
    category: "Motivation",
    status: "active",
    deadline: "3 Days Left",
    participants: 84,
    rewardBadge: "Active Creator",
    difficulty: "Intermediate",
    submissionsCount: 28,
    winnerId: null
  },
  {
    id: "challenge-career-growth",
    title: "Career Growth Stories",
    description: "Write about your internship experiences, resume strategies, or remote interview preparation tips.",
    category: "Career",
    status: "active",
    deadline: "10 Days Left",
    participants: 76,
    rewardBadge: "Trending Voice",
    difficulty: "Intermediate",
    submissionsCount: 22,
    winnerId: null
  },
  {
    id: "challenge-react-guide",
    title: "Beginner-Friendly React Guide",
    description: "Write a guide explaining React hooks, state management, or custom hooks in a very visual, simple way.",
    category: "Coding",
    status: "active",
    deadline: "5 Days Left",
    participants: 110,
    rewardBadge: "Topic Expert",
    difficulty: "Beginner Friendly",
    submissionsCount: 39,
    winnerId: null
  },
  {
    id: "challenge-healthy-routine",
    title: "Healthy Creative Routines",
    description: "How do you manage stress, avoid screen burnout, and maintain physical health while creating daily?",
    category: "Health",
    status: "active",
    deadline: "12 Days Left",
    participants: 62,
    rewardBadge: "Reader Favorite",
    difficulty: "Beginner Friendly",
    submissionsCount: 18,
    winnerId: null
  },
  {
    id: "challenge-startup-lessons",
    title: "Startup & Bootstrapping Lessons",
    description: "Share lessons on launching a side-hustle, marketing an MVP, or scaling a software product with zero funding.",
    category: "Business",
    status: "active",
    deadline: "15 Days Left",
    participants: 54,
    rewardBadge: "Best Content Creator of the Week",
    difficulty: "Advanced",
    submissionsCount: 15,
    winnerId: null
  },
  {
    id: "challenge-coding-habit",
    title: "Your Best Coding Habit",
    description: "What is the single habit (naming conventions, testing, commenting, git workflows) that changed your code quality?",
    category: "Coding",
    status: "completed",
    deadline: "Completed June 15, 2026",
    participants: 145,
    rewardBadge: "Challenge Winner",
    difficulty: "Intermediate",
    submissionsCount: 86,
    winnerId: "winner-01"
  },
  {
    id: "challenge-ai-ethics",
    title: "AI Ethics & Developer Responsibility",
    description: "Write about the implications of code generation tools, privacy concerns, and developer accountability.",
    category: "AI",
    status: "completed",
    deadline: "Completed June 02, 2026",
    participants: 98,
    rewardBadge: "Challenge Winner",
    difficulty: "Advanced",
    submissionsCount: 52,
    winnerId: "winner-02"
  },
  {
    id: "challenge-mindful-workspace",
    title: "Mindful Workspace Habit",
    description: "How smart gadgets, physical aesthetics, and minimalism shape deep focus and coding workflow.",
    category: "Lifestyle",
    status: "completed",
    deadline: "Completed May 20, 2026",
    participants: 168,
    rewardBadge: "Challenge Winner",
    difficulty: "Beginner Friendly",
    submissionsCount: 94,
    winnerId: "winner-03"
  }
];

export const INITIAL_CHALLENGE_WINNERS = [
  {
    id: "winner-01",
    challengeId: "challenge-coding-habit",
    challengeTitle: "Your Best Coding Habit",
    winnerName: "Alex Devlin",
    winnerAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    winningBlogTitle: "10 Coding Habits That Separate Beginners from Pros",
    winningBlogSlug: "why-clean-code-matters-in-real-projects", // using existing route slugs
    badgeWon: "Challenge Winner",
    category: "Coding",
    views: 12200,
    likes: 980,
    comments: 86,
    rank: 1,
    writerExpertise: "Software Architecture",
    writerSlug: "alex-devlin",
    coverImage: "https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=600&auto=format&fit=crop&q=80"
  },
  {
    id: "winner-02",
    challengeId: "challenge-ai-ethics",
    challengeTitle: "AI Ethics & Developer Responsibility",
    winnerName: "Maya Iyer",
    winnerAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    winningBlogTitle: "The Ethical Dilemma of Modern Generative AI Models",
    winningBlogSlug: "ai-project-ideas-for-college-students",
    badgeWon: "Challenge Winner",
    category: "AI",
    views: 8900,
    likes: 640,
    comments: 42,
    rank: 1,
    writerExpertise: "Machine Learning",
    writerSlug: "maya-iyer",
    coverImage: "https://images.unsplash.com/photo-1677442136019-21780efad99a?w=600&auto=format&fit=crop&q=80"
  },
  {
    id: "winner-03",
    challengeId: "challenge-mindful-workspace",
    challengeTitle: "Mindful Workspace Habit",
    winnerName: "Sophia Carter",
    winnerAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    winningBlogTitle: "Minimalist Habits for a Clearer Mind and Focused Workspace",
    winningBlogSlug: "minimalist-habits-for-a-clearer-mind",
    badgeWon: "Challenge Winner",
    category: "Lifestyle",
    views: 15400,
    likes: 1120,
    comments: 94,
    rank: 1,
    writerExpertise: "Mindful Living",
    writerSlug: "sophia-carter",
    coverImage: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=600&auto=format&fit=crop&q=80"
  }
];

export const INITIAL_BADGES = [
  {
    id: "badge-first-blog",
    name: "First Blog Published",
    description: "Awarded when a user publishes their first blog on BlogVerse.",
    requirement: "Publish your first blog on BlogVerse.",
    category: "Writer Growth",
    rarity: "Common",
    icon: "PenLine",
    color: "rgba(59, 130, 246, 0.15)",
    border: "#3b82f6",
    assignedUsersCount: 42,
    unlocked: true,
    progress: { current: 1, target: 1 },
    assignedUsers: [
      { id: "user-sophia", name: "Sophia Carter", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80", expertise: "Lifestyle", earnedAt: "Jan 12, 2026", profileSlug: "sophia-carter", relatedBlog: "Minimalist Habits for a Clearer Mind" },
      { id: "user-alex", name: "Alex Devlin", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80", expertise: "Coding", earnedAt: "Jan 15, 2026", profileSlug: "alex-devlin", relatedBlog: "10 Coding Habits That Separate Beginners from Pros" },
      { id: "user-priya", name: "Priya Sharma", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80", expertise: "Education", earnedAt: "Jan 18, 2026", profileSlug: "priya-sharma", relatedBlog: "How Online Learning is Changing Classrooms" },
      { id: "user-rohan", name: "Rohan Mehta", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80", expertise: "Career", earnedAt: "Jan 22, 2026", profileSlug: "rohan-mehta" }
    ]
  },
  {
    id: "badge-100-followers",
    name: "100 Followers Club",
    description: "Awarded to writers who reach 100 followers on their creator profile.",
    requirement: "Reach 100 followers on BlogVerse.",
    category: "Writer Growth",
    rarity: "Rare",
    icon: "Users",
    color: "rgba(34, 211, 238, 0.15)",
    border: "#22d3ee",
    assignedUsersCount: 18,
    unlocked: false,
    progress: { current: 72, target: 100 },
    assignedUsers: [
      { id: "user-sophia", name: "Sophia Carter", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80", expertise: "Lifestyle", earnedAt: "Feb 10, 2026", profileSlug: "sophia-carter" },
      { id: "user-alex", name: "Alex Devlin", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80", expertise: "Coding", earnedAt: "Feb 14, 2026", profileSlug: "alex-devlin" },
      { id: "user-priya", name: "Priya Sharma", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80", expertise: "Education", earnedAt: "Feb 20, 2026", profileSlug: "priya-sharma" }
    ]
  },
  {
    id: "badge-500-followers",
    name: "500 Followers Club",
    description: "Awarded to writers who reach 500 followers on their creator profile.",
    requirement: "Reach 500 followers on BlogVerse.",
    category: "Writer Growth",
    rarity: "Epic",
    icon: "Users",
    color: "rgba(167, 139, 250, 0.15)",
    border: "#a78bfa",
    assignedUsersCount: 8,
    unlocked: false,
    progress: { current: 72, target: 500 },
    assignedUsers: [
      { id: "user-alex", name: "Alex Devlin", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80", expertise: "Coding", earnedAt: "Mar 12, 2026", profileSlug: "alex-devlin" },
      { id: "user-sophia", name: "Sophia Carter", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80", expertise: "Lifestyle", earnedAt: "Mar 25, 2026", profileSlug: "sophia-carter" }
    ]
  },
  {
    id: "badge-1k-followers",
    name: "1K Followers Creator",
    description: "Reach 1,000 followers and unlock premium status on BlogVerse.",
    requirement: "Reach 1,000 followers on BlogVerse.",
    category: "Writer Growth",
    rarity: "Legendary",
    icon: "Users",
    color: "rgba(245, 158, 11, 0.15)",
    border: "#f59e0b",
    assignedUsersCount: 3,
    unlocked: false,
    progress: { current: 72, target: 1000 },
    assignedUsers: [
      { id: "user-alex", name: "Alex Devlin", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80", expertise: "Coding", earnedAt: "May 18, 2026", profileSlug: "alex-devlin" }
    ]
  },
  {
    id: "badge-best-creator-week",
    name: "Best Content Creator of the Week",
    description: "Awarded to the writer with the highest weekly engagement score across their blogs.",
    requirement: "Rank #1 on the weekly writers engagement leaderboard.",
    category: "Content Quality",
    rarity: "Legendary",
    icon: "Trophy",
    color: "rgba(245, 158, 11, 0.15)",
    border: "#f59e0b",
    assignedUsersCount: 4,
    unlocked: true,
    progress: { current: 1, target: 1 },
    assignedUsers: [
      { id: "user-alex", name: "Alex Devlin", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80", expertise: "Coding", earnedAt: "May 12, 2026", profileSlug: "alex-devlin" },
      { id: "user-sophia", name: "Sophia Carter", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80", expertise: "Lifestyle", earnedAt: "June 08, 2026", profileSlug: "sophia-carter" }
    ]
  },
  {
    id: "badge-emerging-writer",
    name: "Emerging Writer",
    description: "Awarded to new creators who gain high engagement scores in their first month.",
    requirement: "Obtain over 200 likes within 30 days of joining.",
    category: "Writer Growth",
    rarity: "Rare",
    icon: "TrendingUp",
    color: "rgba(167, 139, 250, 0.15)",
    border: "#a78bfa",
    assignedUsersCount: 12,
    unlocked: true,
    progress: { current: 1, target: 1 },
    assignedUsers: [
      { id: "user-priya", name: "Priya Sharma", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80", expertise: "Education", earnedAt: "Feb 05, 2026", profileSlug: "priya-sharma" },
      { id: "user-rohan", name: "Rohan Mehta", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80", expertise: "Career", earnedAt: "Feb 18, 2026", profileSlug: "rohan-mehta" }
    ]
  },
  {
    id: "badge-active-creator",
    name: "Active Creator",
    description: "Publish blogs consistently for 5 weeks in a row.",
    requirement: "Publish at least 1 blog per week for 5 consecutive weeks.",
    category: "Consistency",
    rarity: "Rare",
    icon: "Zap",
    color: "rgba(16, 185, 129, 0.15)",
    border: "#10b981",
    assignedUsersCount: 15,
    unlocked: false,
    progress: { current: 3, target: 5 },
    assignedUsers: [
      { id: "user-sophia", name: "Sophia Carter", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80", expertise: "Lifestyle", earnedAt: "Mar 10, 2026", profileSlug: "sophia-carter" }
    ]
  },
  {
    id: "badge-top-commented",
    name: "Top Commented Blog",
    description: "Receive the highest comment count on a single blog post in the community.",
    requirement: "Publish a blog that gets over 50 comments.",
    category: "Engagement",
    rarity: "Epic",
    icon: "MessageSquare",
    color: "rgba(167, 139, 250, 0.15)",
    border: "#a78bfa",
    assignedUsersCount: 5,
    unlocked: true,
    progress: { current: 1, target: 1 },
    assignedUsers: [
      { id: "user-alex", name: "Alex Devlin", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80", expertise: "Coding", earnedAt: "Apr 04, 2026", profileSlug: "alex-devlin", relatedBlog: "10 Coding Habits That Separate Beginners from Pros" }
    ]
  },
  {
    id: "badge-most-liked",
    name: "Most Liked Blog",
    description: "Awarded to writers whose blogs reach the top liked rankings.",
    requirement: "Have a blog cross 500 likes on the platform.",
    category: "Engagement",
    rarity: "Epic",
    icon: "Heart",
    color: "rgba(236, 72, 153, 0.15)",
    border: "#ec4899",
    assignedUsersCount: 6,
    unlocked: true,
    progress: { current: 1, target: 1 },
    assignedUsers: [
      { id: "user-sophia", name: "Sophia Carter", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80", expertise: "Lifestyle", earnedAt: "May 10, 2026", profileSlug: "sophia-carter", relatedBlog: "Minimalist Habits for a Clearer Mind" }
    ]
  },
  {
    id: "badge-reader-favorite",
    name: "Reader Favorite",
    description: "Your blog becomes one of the most bookmarked resources.",
    requirement: "Get bookmarked 50+ times on a single blog.",
    category: "Content Quality",
    rarity: "Epic",
    icon: "Bookmark",
    color: "rgba(34, 211, 238, 0.15)",
    border: "#22d3ee",
    assignedUsersCount: 11,
    unlocked: false,
    progress: { current: 8, target: 10 },
    assignedUsers: [
      { id: "user-alex", name: "Alex Devlin", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80", expertise: "Coding", earnedAt: "Mar 02, 2026", profileSlug: "alex-devlin" }
    ]
  },
  {
    id: "badge-challenge-winner",
    name: "Challenge Winner",
    description: "Win any weekly writing challenge in the community.",
    requirement: "Win first place in a BlogVerse community writing challenge.",
    category: "Challenge",
    rarity: "Epic",
    icon: "Crown",
    color: "rgba(245, 158, 11, 0.15)",
    border: "#f59e0b",
    assignedUsersCount: 3,
    unlocked: true,
    progress: { current: 1, target: 1 },
    assignedUsers: [
      { id: "user-alex", name: "Alex Devlin", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80", expertise: "Coding", earnedAt: "June 15, 2026", profileSlug: "alex-devlin", relatedBlog: "10 Coding Habits That Separate Beginners from Pros" },
      { id: "user-maya", name: "Maya Iyer", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80", expertise: "AI", earnedAt: "June 02, 2026", profileSlug: "maya-iyer", relatedBlog: "The Ethical Dilemma of Modern Generative AI Models" },
      { id: "user-sophia", name: "Sophia Carter", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80", expertise: "Lifestyle", earnedAt: "May 20, 2026", profileSlug: "sophia-carter", relatedBlog: "Minimalist Habits for a Clearer Mind" }
    ]
  },
  {
    id: "badge-helpful-member",
    name: "Helpful Community Member",
    description: "Contribute useful comments and discussions in the community hub.",
    requirement: "Have 15 of your discussion posts/replies marked as helpful by moderators.",
    category: "Community",
    rarity: "Rare",
    icon: "HelpCircle",
    color: "rgba(16, 185, 129, 0.15)",
    border: "#10b981",
    assignedUsersCount: 9,
    unlocked: false,
    progress: { current: 8, target: 15 },
    assignedUsers: [
      { id: "user-priya", name: "Priya Sharma", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80", expertise: "Education", earnedAt: "Apr 12, 2026", profileSlug: "priya-sharma" }
    ]
  },
  {
    id: "badge-topic-expert",
    name: "Topic Expert",
    description: "Publish 5 high-quality blogs in a single category.",
    requirement: "Publish 5 articles in one category with average likes > 100.",
    category: "Leadership",
    rarity: "Epic",
    icon: "BookOpen",
    color: "rgba(167, 139, 250, 0.15)",
    border: "#a78bfa",
    assignedUsersCount: 7,
    unlocked: false,
    progress: { current: 3, target: 5 },
    assignedUsers: [
      { id: "user-alex", name: "Alex Devlin", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80", expertise: "Coding", earnedAt: "May 30, 2026", profileSlug: "alex-devlin" }
    ]
  },
  {
    id: "badge-trending-voice",
    name: "Trending Voice",
    description: "Your blog or creator profile trends in the community highlight feed.",
    requirement: "Trend on the Explore page active recommendations.",
    category: "Engagement",
    rarity: "Legendary",
    icon: "Flame",
    color: "rgba(245, 158, 11, 0.15)",
    border: "#f59e0b",
    assignedUsersCount: 5,
    unlocked: true,
    progress: { current: 1, target: 1 },
    assignedUsers: [
      { id: "user-sophia", name: "Sophia Carter", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80", expertise: "Lifestyle", earnedAt: "June 20, 2026", profileSlug: "sophia-carter" }
    ]
  }
];

export const RECENT_BADGE_WINNERS = [
  {
    id: "rb-1",
    name: "Alex Devlin",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    badgeName: "Challenge Winner",
    date: "June 15, 2026",
    achievement: "Won the 'Your Best Coding Habit' writing prompt challenge.",
    profileSlug: "alex-devlin"
  },
  {
    id: "rb-2",
    name: "Sophia Carter",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    badgeName: "Trending Voice",
    date: "June 20, 2026",
    achievement: "Her creator profile ranked #1 in weekly views growth.",
    profileSlug: "sophia-carter"
  },
  {
    id: "rb-3",
    name: "Maya Iyer",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    badgeName: "Challenge Winner",
    date: "June 02, 2026",
    achievement: "Won the 'AI Ethics & Developer Responsibility' writing prompt challenge.",
    profileSlug: "maya-iyer"
  },
  {
    id: "rb-4",
    name: "Priya Sharma",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80",
    badgeName: "Emerging Writer",
    date: "Feb 05, 2026",
    achievement: "Gained over 200 likes within 30 days of joining.",
    profileSlug: "priya-sharma"
  }
];

export const TOP_BADGE_EARNERS = [
  {
    rank: 1,
    name: "Alex Devlin",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    totalBadges: 8,
    legendaryCount: 3,
    latestBadge: "Challenge Winner",
    profileSlug: "alex-devlin"
  },
  {
    rank: 2,
    name: "Sophia Carter",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    totalBadges: 6,
    legendaryCount: 2,
    latestBadge: "Trending Voice",
    profileSlug: "sophia-carter"
  },
  {
    rank: 3,
    name: "Priya Sharma",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80",
    totalBadges: 4,
    legendaryCount: 0,
    latestBadge: "Emerging Writer",
    profileSlug: "priya-sharma"
  },
  {
    rank: 4,
    name: "Rohan Mehta",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80",
    totalBadges: 3,
    legendaryCount: 0,
    latestBadge: "First Blog Published",
    profileSlug: "rohan-mehta"
  }
];

export const INITIAL_GROUPS = [
  {
    id: "group-ai-writers",
    slug: "ai-writers-circle",
    name: "AI Writers Circle",
    category: "AI",
    description: "For writers exploring AI tools, automation, future work, and ethical AI.",
    icon: "Cpu",
    coverGradient: "linear-gradient(135deg, rgba(167, 139, 250, 0.15), rgba(139, 92, 246, 0.08))",
    bg: "linear-gradient(135deg, rgba(167, 139, 250, 0.1), rgba(139, 92, 246, 0.05))",
    glow: "rgba(167, 139, 250, 0.3)",
    membersCount: 124,
    activeDiscussions: 18,
    weeklyPosts: 32,
    growth: 28,
    trendingTopic: "Generative AI for Students",
    memberIds: ["writer-elena", "writer-rohan", "writer-sarah"],
    members: [
      { id: "writer-elena", name: "Elena Vance", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80", expertise: "AI Ethics", role: "Founder & Moderator", blogs: 8, likes: 950, slug: "elena-vance" },
      { id: "writer-rohan", name: "Rohan Mehta", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80", expertise: "Automation", role: "Contributor", blogs: 5, likes: 620, slug: "rohan-mehta" },
      { id: "writer-sarah", name: "Sarah Jonas", avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80", expertise: "EdTech", role: "Creator", blogs: 3, likes: 290, slug: "sarah-jonas" }
    ]
  },
  {
    id: "group-coding-learners",
    slug: "coding-learners-club",
    name: "Coding Learners Club",
    category: "Coding",
    description: "A space for coding tutorials, clean code, JavaScript, React, GitHub, and developer growth.",
    icon: "Code",
    coverGradient: "linear-gradient(135deg, rgba(16, 185, 129, 0.15), rgba(5, 150, 105, 0.08))",
    bg: "linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(5, 150, 105, 0.05))",
    glow: "rgba(16, 185, 129, 0.3)",
    membersCount: 245,
    activeDiscussions: 42,
    weeklyPosts: 58,
    growth: 15,
    trendingTopic: "Vite + React 19 Upgrades",
    memberIds: ["writer-alex", "writer-vikram", "writer-neha"],
    members: [
      { id: "writer-alex", name: "Alex Devlin", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80", expertise: "Coding", role: "Moderator", blogs: 12, likes: 1420, slug: "alex-devlin" },
      { id: "writer-vikram", name: "Vikram Desai", avatar: "https://images.unsplash.com/photo-1500048993953-d23a436266cf?w=150&auto=format&fit=crop&q=80", expertise: "Cloud Coding", role: "Tech Lead", blogs: 9, likes: 980, slug: "vikram-desai" },
      { id: "writer-neha", name: "Neha Kapoor", avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80", expertise: "UI Dev", role: "Contributor", blogs: 4, likes: 310, slug: "neha-kapoor" }
    ]
  },
  {
    id: "group-career-growth",
    slug: "career-growth-club",
    name: "Career Growth Club",
    category: "Career",
    description: "For freshers, students, and professionals writing about interviews, resumes, jobs, and career habits.",
    icon: "Briefcase",
    coverGradient: "linear-gradient(135deg, rgba(245, 158, 11, 0.15), rgba(217, 119, 6, 0.08))",
    bg: "linear-gradient(135deg, rgba(245, 158, 11, 0.1), rgba(217, 119, 6, 0.05))",
    glow: "rgba(245, 158, 11, 0.3)",
    membersCount: 182,
    activeDiscussions: 29,
    weeklyPosts: 36,
    growth: 12,
    trendingTopic: "Remote Work Negotiation",
    memberIds: ["writer-vikram", "writer-priya", "writer-karan"],
    members: [
      { id: "writer-karan", name: "Karan Malhotra", avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80", expertise: "Career Coach", role: "Founder", blogs: 6, likes: 580, slug: "karan-malhotra" },
      { id: "writer-vikram", name: "Vikram Desai", avatar: "https://images.unsplash.com/photo-1500048993953-d23a436266cf?w=150&auto=format&fit=crop&q=80", expertise: "Interview Prep", role: "Moderator", blogs: 7, likes: 640, slug: "vikram-desai" },
      { id: "writer-priya", name: "Priya Sharma", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80", expertise: "Education Strategy", role: "Contributor", blogs: 4, likes: 320, slug: "priya-sharma" }
    ]
  },
  {
    id: "group-motivation-writers",
    slug: "motivation-writers-circle",
    name: "Motivation Writers Circle",
    category: "Motivation",
    description: "For writers sharing habits, discipline, self-growth, productivity, and mindset.",
    icon: "Target",
    coverGradient: "linear-gradient(135deg, rgba(239, 68, 68, 0.15), rgba(220, 38, 38, 0.08))",
    bg: "linear-gradient(135deg, rgba(239, 68, 68, 0.1), rgba(220, 38, 38, 0.05))",
    glow: "rgba(239, 68, 68, 0.3)",
    membersCount: 156,
    activeDiscussions: 19,
    weeklyPosts: 28,
    growth: 10,
    trendingTopic: "Digital Minimalist Fasting",
    memberIds: ["writer-ananya", "writer-sophia", "writer-riya"],
    members: [
      { id: "writer-sophia", name: "Sophia Carter", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80", expertise: "Habits", role: "Co-Founder", blogs: 9, likes: 920, slug: "sophia-carter" },
      { id: "writer-ananya", name: "Ananya Rao", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80", expertise: "Mindset", role: "Moderator", blogs: 5, likes: 450, slug: "ananya-rao" },
      { id: "writer-riya", name: "Riya Sen", avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&auto=format&fit=crop&q=80", expertise: "Discipline", role: "Contributor", blogs: 3, likes: 210, slug: "riya-sen" }
    ]
  },
  {
    id: "group-student-bloggers",
    slug: "student-bloggers-hub",
    name: "Student Bloggers Hub",
    category: "Education",
    description: "For students writing about learning, study guides, projects, notes, and academic growth.",
    icon: "GraduationCap",
    coverGradient: "linear-gradient(135deg, rgba(59, 130, 246, 0.15), rgba(37, 99, 235, 0.08))",
    bg: "linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(37, 99, 235, 0.05))",
    glow: "rgba(59, 130, 246, 0.3)",
    membersCount: 195,
    activeDiscussions: 24,
    weeklyPosts: 45,
    growth: 18,
    trendingTopic: "Self-paced Project Portfolios",
    memberIds: ["writer-priya", "writer-sarah", "writer-aman"],
    members: [
      { id: "writer-priya", name: "Priya Sharma", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80", expertise: "Online Learning", role: "Moderator", blogs: 8, likes: 780, slug: "priya-sharma" },
      { id: "writer-sarah", name: "Sarah Jonas", avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80", expertise: "EdTech", role: "Contributor", blogs: 4, likes: 350, slug: "sarah-jonas" },
      { id: "writer-aman", name: "Aman Verma", avatar: "https://images.unsplash.com/photo-1500048993953-d23a436266cf?w=150&auto=format&fit=crop&q=80", expertise: "Study Methods", role: "Creator", blogs: 3, likes: 240, slug: "aman-verma" }
    ]
  },
  {
    id: "group-startup-business",
    slug: "startup-business-voices",
    name: "Startup & Business Voices",
    category: "Business",
    description: "For creators writing about startups, business growth, leadership, marketing, and entrepreneurship.",
    icon: "TrendingUp",
    coverGradient: "linear-gradient(135deg, rgba(16, 185, 129, 0.15), rgba(4, 120, 87, 0.08))",
    bg: "linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(4, 120, 87, 0.05))",
    glow: "rgba(16, 185, 129, 0.3)",
    membersCount: 138,
    activeDiscussions: 16,
    weeklyPosts: 22,
    growth: 8,
    trendingTopic: "SaaS MVP Marketing",
    memberIds: ["writer-rohan", "writer-mia", "writer-arjun"],
    members: [
      { id: "writer-rohan", name: "Rohan Mehta", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80", expertise: "Startups", role: "Moderator", blogs: 6, likes: 580, slug: "rohan-mehta" },
      { id: "writer-mia", name: "Mia Wang", avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80", expertise: "Marketing", role: "Lead Editor", blogs: 5, likes: 490, slug: "mia-wang" },
      { id: "writer-arjun", name: "Arjun Kapoor", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80", expertise: "SaaS Launch", role: "Contributor", blogs: 2, likes: 150, slug: "arjun-kapoor" }
    ]
  },
  {
    id: "group-lifestyle-wellness",
    slug: "lifestyle-wellness-creators",
    name: "Lifestyle & Wellness Creators",
    category: "Lifestyle",
    description: "For writers covering wellness, remote work, lifestyle, habits, and healthy routines.",
    icon: "Coffee",
    coverGradient: "linear-gradient(135deg, rgba(100, 116, 139, 0.15), rgba(71, 85, 105, 0.08))",
    bg: "linear-gradient(135deg, rgba(100, 116, 139, 0.1), rgba(71, 85, 105, 0.05))",
    glow: "rgba(100, 116, 139, 0.3)",
    membersCount: 174,
    activeDiscussions: 23,
    weeklyPosts: 31,
    growth: 14,
    trendingTopic: "Ergonomics & Desk Plants",
    memberIds: ["writer-sophia", "writer-julian", "writer-ananya"],
    members: [
      { id: "writer-sophia", name: "Sophia Carter", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80", expertise: "Wellness", role: "Moderator", blogs: 10, likes: 1120, slug: "sophia-carter" },
      { id: "writer-julian", name: "Julian Morn", avatar: "https://images.unsplash.com/photo-1489980508314-941910ded1f4?w=150&auto=format&fit=crop&q=80", expertise: "Lifestyle Design", role: "Contributor", blogs: 4, likes: 320, slug: "julian-morn" },
      { id: "writer-ananya", name: "Ananya Rao", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80", expertise: "Healthy Routines", role: "Contributor", blogs: 3, likes: 210, slug: "ananya-rao" }
    ]
  },
  {
    id: "group-travel-storytellers",
    slug: "travel-storytellers",
    name: "Travel Storytellers",
    category: "Travel",
    description: "For creators writing travel stories, cultural experiences, digital nomad life, and destination guides.",
    icon: "Compass",
    coverGradient: "linear-gradient(135deg, rgba(34, 211, 238, 0.15), rgba(6, 182, 212, 0.08))",
    bg: "linear-gradient(135deg, rgba(34, 211, 238, 0.1), rgba(6, 182, 212, 0.05))",
    glow: "rgba(34, 211, 238, 0.3)",
    membersCount: 110,
    activeDiscussions: 12,
    weeklyPosts: 17,
    growth: 5,
    trendingTopic: "Southeast Asia Nomad Hubs",
    memberIds: ["writer-mia", "writer-sora", "writer-kabir"],
    members: [
      { id: "writer-kabir", name: "Kabir Khan", avatar: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&auto=format&fit=crop&q=80", expertise: "Vagabond Diaries", role: "Founder", blogs: 5, likes: 480, slug: "kabir-khan" },
      { id: "writer-sora", name: "Sora Sato", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80", expertise: "Digital Nomad", role: "Moderator", blogs: 4, likes: 360, slug: "sora-sato" },
      { id: "writer-mia", name: "Mia Wang", avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80", expertise: "Solo Travel", role: "Contributor", blogs: 3, likes: 210, slug: "mia-wang" }
    ]
  }
];

export const INITIAL_GROUP_DISCUSSIONS = [
  {
    id: "discussion-ai-01",
    groupId: "group-ai-writers",
    groupName: "AI Writers Circle",
    title: "Should AI tools be used for blog writing?",
    category: "AI",
    participants: 34,
    comments: 86,
    lastActive: "2h ago",
    slug: "ai-writers-circle"
  },
  {
    id: "discussion-coding-01",
    groupId: "group-coding-learners",
    groupName: "Coding Learners Club",
    title: "Best way to explain React 19 custom hooks?",
    category: "Coding",
    participants: 45,
    comments: 112,
    lastActive: "4h ago",
    slug: "coding-learners-club"
  },
  {
    id: "discussion-career-01",
    groupId: "group-career-growth",
    groupName: "Career Growth Club",
    title: "Resume tips for remote engineering freshers",
    category: "Career",
    participants: 28,
    comments: 54,
    lastActive: "1d ago",
    slug: "career-growth-club"
  },
  {
    id: "discussion-mot-01",
    groupId: "group-motivation-writers",
    groupName: "Motivation Writers Circle",
    title: "How to stay consistent when you have zero readers?",
    category: "Motivation",
    participants: 39,
    comments: 92,
    lastActive: "5h ago",
    slug: "motivation-writers-circle"
  },
  {
    id: "discussion-stud-01",
    groupId: "group-student-bloggers",
    groupName: "Student Bloggers Hub",
    title: "Best academic project topics for tech bloggers?",
    category: "Education",
    participants: 23,
    comments: 48,
    lastActive: "12h ago",
    slug: "student-bloggers-hub"
  }
];

export const INITIAL_GROUP_BLOGS = [
  {
    id: "gblog-01",
    slug: "why-clean-code-matters-in-real-projects",
    title: "Clean Code Architecture in React 19",
    groupId: "group-coding-learners",
    groupName: "Coding Learners Club",
    category: "Coding",
    writerName: "Alex Devlin",
    writerAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&auto=format&fit=crop&q=80",
    views: 12200,
    likes: 980,
    comments: 86,
    coverImage: "https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=600&auto=format&fit=crop&q=80"
  },
  {
    id: "gblog-02",
    slug: "ai-project-ideas-for-college-students",
    title: "The Ethical Dilemma of Modern Generative AI Models",
    groupId: "group-ai-writers",
    groupName: "AI Writers Circle",
    category: "AI",
    writerName: "Elena Vance",
    writerAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=80",
    views: 8900,
    likes: 640,
    comments: 42,
    coverImage: "https://images.unsplash.com/photo-1677442136019-21780efad99a?w=600&auto=format&fit=crop&q=80"
  },
  {
    id: "gblog-03",
    slug: "minimalist-habits-for-a-clearer-mind",
    title: "Minimalist Habits for a Clearer Mind and Focused Workspace",
    groupId: "group-lifestyle-wellness",
    groupName: "Lifestyle & Wellness Creators",
    category: "Lifestyle",
    writerName: "Sophia Carter",
    writerAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&auto=format&fit=crop&q=80",
    views: 15400,
    likes: 1120,
    comments: 94,
    coverImage: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=600&auto=format&fit=crop&q=80"
  },
  {
    id: "gblog-04",
    slug: "how-online-learning-is-changing-classrooms",
    title: "Self-Paced Learning Routines that Actually Work",
    groupId: "group-student-bloggers",
    groupName: "Student Bloggers Hub",
    category: "Education",
    writerName: "Priya Sharma",
    writerAvatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&auto=format&fit=crop&q=80",
    views: 6700,
    likes: 410,
    comments: 34,
    coverImage: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop&q=80"
  }
];

