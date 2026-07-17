import { DB_KEYS } from './firebaseConfig';
import { generateSlug } from '../utils/slugGenerator';
import { calculateReadTime } from '../utils/readTime';
import { filterBadWords } from '../utils/badWordsFilter';

export const blogService = {
  // ==========================================
  // BLOG DATA OPERATIONS
  // ==========================================
  
  getBlogs: async (options = {}) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const blogs = JSON.parse(localStorage.getItem(DB_KEYS.BLOGS) || '[]');
    const users = JSON.parse(localStorage.getItem(DB_KEYS.USERS) || '[]');
    
    let result = blogs;

    // Filter by status (unless admin asks for all)
    if (!options.includeAllStatus) {
      result = result.filter(b => b.status === 'published');
    } else {
      // Filter out hard deleted ones
      result = result.filter(b => b.status !== 'deleted');
    }

    // Filter by category
    if (options.category) {
      result = result.filter(b => b.category.toLowerCase() === options.category.toLowerCase());
    }

    // Filter by tag
    if (options.tag) {
      result = result.filter(b => b.tags.some(t => t.toLowerCase() === options.tag.toLowerCase()));
    }

    // Filter by author
    if (options.authorId) {
      result = result.filter(b => b.authorId === options.authorId);
    }

    // Search query (title, shortDescription, category, authorName)
    if (options.search) {
      const q = options.search.toLowerCase();
      result = result.filter(b => {
        const author = users.find(u => u.uid === b.authorId);
        const authorName = author ? author.name.toLowerCase() : '';
        return (
          b.title.toLowerCase().includes(q) ||
          b.shortDescription.toLowerCase().includes(q) ||
          b.category.toLowerCase().includes(q) ||
          b.tags.some(t => t.toLowerCase().includes(q)) ||
          authorName.includes(q)
        );
      });
    }

    // Populate Author Info
    result = result.map(b => {
      const author = users.find(u => u.uid === b.authorId);
      return {
        ...b,
        author: author ? { name: author.name, photoURL: author.photoURL, bio: author.bio } : { name: 'Unknown User', photoURL: '' }
      };
    });

    // Sorting
    if (options.sortBy === 'trending') {
      // Score based on views + 4 * likes + 2 * comments
      result.sort((a, b) => {
        const scoreA = (a.viewsCount || 0) + (a.likesCount || 0) * 4 + (a.commentsCount || 0) * 2;
        const scoreB = (b.viewsCount || 0) + (b.likesCount || 0) * 4 + (b.commentsCount || 0) * 2;
        return scoreB - scoreA;
      });
    } else if (options.sortBy === 'views') {
      result.sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0));
    } else if (options.sortBy === 'likes') {
      result.sort((a, b) => (b.likesCount || 0) - (a.likesCount || 0));
    } else if (options.sortBy === 'comments') {
      result.sort((a, b) => (b.commentsCount || 0) - (a.commentsCount || 0));
    } else if (options.sortBy === 'alphabetical') {
      result.sort((a, b) => a.title.localeCompare(b.title));
    } else if (options.sortBy === 'featured') {
      result = result.filter(b => (b.viewsCount || 0) > 400);
      result.sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0));
    } else if (options.sortBy === 'editor') {
      result = result.filter(b => ['technology', 'coding', 'ai'].includes(b.category.toLowerCase()));
      result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else {
      // Default: Latest
      result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    return result;
  },

  getBlogBySlug: async (slug) => {
    await new Promise(resolve => setTimeout(resolve, 400));
    const blogs = JSON.parse(localStorage.getItem(DB_KEYS.BLOGS) || '[]');
    const users = JSON.parse(localStorage.getItem(DB_KEYS.USERS) || '[]');
    
    const blogIndex = blogs.findIndex(b => b.slug === slug);
    if (blogIndex === -1) {
      throw new Error('Blog post not found.');
    }
    
    // Increment view count
    blogs[blogIndex].viewsCount = (blogs[blogIndex].viewsCount || 0) + 1;
    localStorage.setItem(DB_KEYS.BLOGS, JSON.stringify(blogs));
    
    const blog = blogs[blogIndex];
    const author = users.find(u => u.uid === blog.authorId);
    
    return {
      ...blog,
      author: author ? { name: author.name, photoURL: author.photoURL, bio: author.bio } : { name: 'Unknown User', photoURL: '' }
    };
  },

  getBlogById: async (id) => {
    const blogs = JSON.parse(localStorage.getItem(DB_KEYS.BLOGS) || '[]');
    const blog = blogs.find(b => b.blogId === id);
    if (!blog) throw new Error('Blog not found');
    return blog;
  },

  createBlog: async (title, shortDescription, content, category, tags, coverImageUrl, authorId, contentBlocks = [], coverImageSource = 'url') => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const blogs = JSON.parse(localStorage.getItem(DB_KEYS.BLOGS) || '[]');
    const users = JSON.parse(localStorage.getItem(DB_KEYS.USERS) || '[]');
    
    const blogId = `blog-${Math.random().toString(36).substring(2, 9)}`;
    const slug = generateSlug(title);
    const readTime = calculateReadTime(content);
    
    const createdAt = new Date().toISOString();
    // Edit lock is 24 hours in the future
    const editLockedAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    
    const newBlog = {
      blogId,
      authorId,
      title,
      slug,
      shortDescription,
      content,
      contentBlocks,
      coverImageSource,
      category,
      tags: tags.map(t => t.trim().toLowerCase()).filter(t => t.length > 0),
      coverImageUrl: coverImageUrl || 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=800&auto=format&fit=crop&q=80',
      status: 'published',
      likesCount: 0,
      commentsCount: 0,
      viewsCount: 0,
      readTime,
      createdAt,
      updatedAt: createdAt,
      editLockedAt
    };
    
    blogs.push(newBlog);
    localStorage.setItem(DB_KEYS.BLOGS, JSON.stringify(blogs));
    
    // Update user stats
    const userIndex = users.findIndex(u => u.uid === authorId);
    if (userIndex !== -1) {
      users[userIndex].totalBlogs = (users[userIndex].totalBlogs || 0) + 1;
      localStorage.setItem(DB_KEYS.USERS, JSON.stringify(users));
    }
    
    return newBlog;
  },

  updateBlog: async (blogId, title, shortDescription, content, category, tags, coverImageUrl, authorId, contentBlocks = [], coverImageSource = 'url') => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const blogs = JSON.parse(localStorage.getItem(DB_KEYS.BLOGS) || '[]');
    const blogIndex = blogs.findIndex(b => b.blogId === blogId);
    
    if (blogIndex === -1) {
      throw new Error('Blog not found.');
    }
    
    const blog = blogs[blogIndex];
    
    // Authorization Check
    if (blog.authorId !== authorId) {
      throw new Error('You are not authorized to edit this post.');
    }
    
    // 24 Hour Lock Check
    if (new Date() > new Date(blog.editLockedAt)) {
      throw new Error('Editing is locked. Posts can only be edited within 24 hours of publication.');
    }
    
    const updatedBlog = {
      ...blog,
      title,
      shortDescription,
      content,
      contentBlocks,
      coverImageSource,
      category,
      tags: tags.map(t => t.trim().toLowerCase()).filter(t => t.length > 0),
      coverImageUrl: coverImageUrl || blog.coverImageUrl,
      readTime: calculateReadTime(content),
      updatedAt: new Date().toISOString()
    };
    
    blogs[blogIndex] = updatedBlog;
    localStorage.setItem(DB_KEYS.BLOGS, JSON.stringify(blogs));
    return updatedBlog;
  },

  // ==========================================
  // INTERACTIONS (LIKES & COMMENTS)
  // ==========================================
  
  likeBlog: async (blogId, userId) => {
    const likes = JSON.parse(localStorage.getItem(DB_KEYS.LIKES) || '[]');
    const blogs = JSON.parse(localStorage.getItem(DB_KEYS.BLOGS) || '[]');
    const users = JSON.parse(localStorage.getItem(DB_KEYS.USERS) || '[]');
    
    const likeIndex = likes.findIndex(l => l.blogId === blogId && l.userId === userId);
    const blogIndex = blogs.findIndex(b => b.blogId === blogId);
    
    if (blogIndex === -1) throw new Error('Blog post not found.');
    const blog = blogs[blogIndex];
    let isLiked = false;
    
    if (likeIndex !== -1) {
      // Unlike
      likes.splice(likeIndex, 1);
      blog.likesCount = Math.max(0, (blog.likesCount || 0) - 1);
      
      // Update Author Likes Total
      const authorIndex = users.findIndex(u => u.uid === blog.authorId);
      if (authorIndex !== -1) {
        users[authorIndex].totalLikes = Math.max(0, (users[authorIndex].totalLikes || 0) - 1);
      }
    } else {
      // Like
      const likeId = `like-${Math.random().toString(36).substring(2, 9)}`;
      likes.push({ likeId, blogId, userId, createdAt: new Date().toISOString() });
      blog.likesCount = (blog.likesCount || 0) + 1;
      isLiked = true;
      
      // Update Author Likes Total
      const authorIndex = users.findIndex(u => u.uid === blog.authorId);
      if (authorIndex !== -1) {
        users[authorIndex].totalLikes = (users[authorIndex].totalLikes || 0) + 1;
      }
      
      // Create Notification (if not liking own blog)
      if (blog.authorId !== userId) {
        const liker = users.find(u => u.uid === userId);
        const likerName = liker ? liker.name : 'A reader';
        const notifications = JSON.parse(localStorage.getItem(DB_KEYS.NOTIFICATIONS) || '[]');
        notifications.push({
          notificationId: `notif-${Math.random().toString(36).substring(2, 9)}`,
          userId: blog.authorId,
          type: 'like',
          message: `${likerName} liked your blog: "${blog.title}"`,
          relatedId: blog.blogId,
          isRead: false,
          createdAt: new Date().toISOString()
        });
        localStorage.setItem(DB_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
      }
    }
    
    localStorage.setItem(DB_KEYS.LIKES, JSON.stringify(likes));
    localStorage.setItem(DB_KEYS.BLOGS, JSON.stringify(blogs));
    localStorage.setItem(DB_KEYS.USERS, JSON.stringify(users));
    
    return { likesCount: blog.likesCount, isLiked };
  },

  hasUserLikedBlog: (blogId, userId) => {
    if (!userId) return false;
    const likes = JSON.parse(localStorage.getItem(DB_KEYS.LIKES) || '[]');
    return likes.some(l => l.blogId === blogId && l.userId === userId);
  },

  getComments: async (blogId) => {
    const comments = JSON.parse(localStorage.getItem(DB_KEYS.COMMENTS) || '[]');
    const users = JSON.parse(localStorage.getItem(DB_KEYS.USERS) || '[]');
    
    const blogComments = comments.filter(c => c.blogId === blogId && c.status === 'active');
    
    return blogComments.map(c => {
      const user = users.find(u => u.uid === c.userId);
      return {
        ...c,
        user: user ? { name: user.name, photoURL: user.photoURL } : { name: 'Anonymous', photoURL: '' }
      };
    }).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  },

  addComment: async (blogId, userId, text) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const comments = JSON.parse(localStorage.getItem(DB_KEYS.COMMENTS) || '[]');
    const blogs = JSON.parse(localStorage.getItem(DB_KEYS.BLOGS) || '[]');
    const users = JSON.parse(localStorage.getItem(DB_KEYS.USERS) || '[]');
    
    const blogIndex = blogs.findIndex(b => b.blogId === blogId);
    if (blogIndex === -1) throw new Error('Blog not found.');
    
    const cleanText = filterBadWords(text);
    const commentId = `comment-${Math.random().toString(36).substring(2, 9)}`;
    const newComment = {
      commentId,
      blogId,
      userId,
      text: cleanText,
      status: 'active',
      createdAt: new Date().toISOString(),
      reportsCount: 0
    };
    
    comments.push(newComment);
    localStorage.setItem(DB_KEYS.COMMENTS, JSON.stringify(comments));
    
    // Update count on blog
    blogs[blogIndex].commentsCount = (blogs[blogIndex].commentsCount || 0) + 1;
    localStorage.setItem(DB_KEYS.BLOGS, JSON.stringify(blogs));
    
    // Create Notification (if not commenting on own blog)
    const blog = blogs[blogIndex];
    if (blog.authorId !== userId) {
      const commenter = users.find(u => u.uid === userId);
      const commenterName = commenter ? commenter.name : 'A reader';
      const notifications = JSON.parse(localStorage.getItem(DB_KEYS.NOTIFICATIONS) || '[]');
      notifications.push({
        notificationId: `notif-${Math.random().toString(36).substring(2, 9)}`,
        userId: blog.authorId,
        type: 'comment',
        message: `${commenterName} commented: "${cleanText.substring(0, 40)}${cleanText.length > 40 ? '...' : ''}" on your blog`,
        relatedId: blog.blogId,
        isRead: false,
        createdAt: new Date().toISOString()
      });
      localStorage.setItem(DB_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
    }
    
    const commenter = users.find(u => u.uid === userId);
    return {
      ...newComment,
      user: commenter ? { name: commenter.name, photoURL: commenter.photoURL } : { name: 'Anonymous', photoURL: '' }
    };
  },

  // ==========================================
  // MODERATION & REPORT SYSTEM
  // ==========================================
  
  reportContent: async (targetType, targetId, reporterId, reason, description) => {
    await new Promise(resolve => setTimeout(resolve, 400));
    const reports = JSON.parse(localStorage.getItem(DB_KEYS.REPORTS) || '[]');
    const reportId = `rep-${Math.random().toString(36).substring(2, 9)}`;
    
    const newReport = {
      reportId,
      targetType,
      targetId,
      reporterId,
      reason,
      description,
      status: 'pending',
      createdAt: new Date().toISOString(),
      reviewedBy: null,
      reviewedAt: null
    };
    
    reports.push(newReport);
    localStorage.setItem(DB_KEYS.REPORTS, JSON.stringify(reports));

    // Update the flag on content (optional metadata)
    if (targetType === 'blog') {
      const blogs = JSON.parse(localStorage.getItem(DB_KEYS.BLOGS) || '[]');
      const blogIdx = blogs.findIndex(b => b.blogId === targetId);
      if (blogIdx !== -1) {
        blogs[blogIdx].status = 'reported';
        localStorage.setItem(DB_KEYS.BLOGS, JSON.stringify(blogs));
      }
    } else if (targetType === 'comment') {
      const comments = JSON.parse(localStorage.getItem(DB_KEYS.COMMENTS) || '[]');
      const commentIdx = comments.findIndex(c => c.commentId === targetId);
      if (commentIdx !== -1) {
        comments[commentIdx].reportsCount = (comments[commentIdx].reportsCount || 0) + 1;
        localStorage.setItem(DB_KEYS.COMMENTS, JSON.stringify(comments));
      }
    }
    
    return newReport;
  },

  getReports: async () => {
    const reports = JSON.parse(localStorage.getItem(DB_KEYS.REPORTS) || '[]');
    const users = JSON.parse(localStorage.getItem(DB_KEYS.USERS) || '[]');
    const blogs = JSON.parse(localStorage.getItem(DB_KEYS.BLOGS) || '[]');
    const comments = JSON.parse(localStorage.getItem(DB_KEYS.COMMENTS) || '[]');
    
    return reports.map(r => {
      const reporter = users.find(u => u.uid === r.reporterId);
      
      let targetTitle = '';
      let targetAuthorId = '';
      
      if (r.targetType === 'blog') {
        const blog = blogs.find(b => b.blogId === r.targetId);
        targetTitle = blog ? blog.title : 'Deleted Blog';
        targetAuthorId = blog ? blog.authorId : '';
      } else {
        const comment = comments.find(c => c.commentId === r.targetId);
        targetTitle = comment ? `Comment: "${comment.text.substring(0, 40)}..."` : 'Deleted Comment';
        targetAuthorId = comment ? comment.userId : '';
      }
      
      const targetAuthor = users.find(u => u.uid === targetAuthorId);
      
      return {
        ...r,
        reporterName: reporter ? reporter.name : 'Unknown Reporter',
        targetTitle,
        targetAuthorName: targetAuthor ? targetAuthor.name : 'Unknown Author',
        targetAuthorId
      };
    }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  handleReportAction: async (reportId, action, adminId, adminNote = '') => {
    await new Promise(resolve => setTimeout(resolve, 600));
    
    const reports = JSON.parse(localStorage.getItem(DB_KEYS.REPORTS) || '[]');
    const blogs = JSON.parse(localStorage.getItem(DB_KEYS.BLOGS) || '[]');
    const comments = JSON.parse(localStorage.getItem(DB_KEYS.COMMENTS) || '[]');
    const users = JSON.parse(localStorage.getItem(DB_KEYS.USERS) || '[]');
    const logs = JSON.parse(localStorage.getItem(DB_KEYS.LOGS) || '[]');
    const notifications = JSON.parse(localStorage.getItem(DB_KEYS.NOTIFICATIONS) || '[]');
    
    const reportIndex = reports.findIndex(r => r.reportId === reportId);
    if (reportIndex === -1) throw new Error('Report record not found.');
    
    const report = reports[reportIndex];
    report.status = 'reviewed';
    report.reviewedBy = adminId;
    report.reviewedAt = new Date().toISOString();
    
    let logNote = `Report action: ${action}. `;
    
    if (action === 'hide') {
      if (report.targetType === 'blog') {
        const blogIdx = blogs.findIndex(b => b.blogId === report.targetId);
        if (blogIdx !== -1) {
          blogs[blogIdx].status = 'hidden';
          logNote += `Blog ${blogs[blogIdx].title} was hidden.`;
          
          // Send notification to author
          notifications.push({
            notificationId: `notif-${Math.random().toString(36).substring(2, 9)}`,
            userId: blogs[blogIdx].authorId,
            type: 'moderation',
            message: `Your blog "${blogs[blogIdx].title}" was hidden by admin for: ${report.reason}. Admin note: ${adminNote}`,
            relatedId: report.targetId,
            isRead: false,
            createdAt: new Date().toISOString()
          });
        }
      } else {
        const commIdx = comments.findIndex(c => c.commentId === report.targetId);
        if (commIdx !== -1) {
          comments[commIdx].status = 'hidden';
          logNote += `Comment was hidden.`;
          
          notifications.push({
            notificationId: `notif-${Math.random().toString(36).substring(2, 9)}`,
            userId: comments[commIdx].userId,
            type: 'moderation',
            message: `Your comment was removed by admin. Admin note: ${adminNote}`,
            relatedId: comments[commIdx].blogId,
            isRead: false,
            createdAt: new Date().toISOString()
          });
        }
      }
    } else if (action === 'delete') {
      if (report.targetType === 'blog') {
        const blogIdx = blogs.findIndex(b => b.blogId === report.targetId);
        if (blogIdx !== -1) {
          const authorId = blogs[blogIdx].authorId;
          blogs[blogIdx].status = 'deleted';
          logNote += `Blog "${blogs[blogIdx].title}" soft deleted.`;
          
          notifications.push({
            notificationId: `notif-${Math.random().toString(36).substring(2, 9)}`,
            userId: authorId,
            type: 'moderation',
            message: `Your blog "${blogs[blogIdx].title}" was deleted by admin due to safety policy.`,
            relatedId: '',
            isRead: false,
            createdAt: new Date().toISOString()
          });
        }
      } else {
        const commIdx = comments.findIndex(c => c.commentId === report.targetId);
        if (commIdx !== -1) {
          const authorId = comments[commIdx].userId;
          const blogId = comments[commIdx].blogId;
          comments[commIdx].status = 'deleted';
          logNote += `Comment deleted.`;
          
          notifications.push({
            notificationId: `notif-${Math.random().toString(36).substring(2, 9)}`,
            userId: authorId,
            type: 'moderation',
            message: `Your comment was deleted by admin due to safety policy.`,
            relatedId: blogId,
            isRead: false,
            createdAt: new Date().toISOString()
          });
        }
      }
    } else if (action === 'dismiss') {
      // Restore state
      if (report.targetType === 'blog') {
        const blogIdx = blogs.findIndex(b => b.blogId === report.targetId);
        if (blogIdx !== -1 && blogs[blogIdx].status === 'reported') {
          blogs[blogIdx].status = 'published';
        }
      }
      logNote += `Report dismissed. Content deemed safe.`;
    } else if (action === 'block_user') {
      // Find content author
      let targetAuthorId = '';
      if (report.targetType === 'blog') {
        const blog = blogs.find(b => b.blogId === report.targetId);
        if (blog) targetAuthorId = blog.authorId;
      } else {
        const comment = comments.find(c => c.commentId === report.targetId);
        if (comment) targetAuthorId = comment.userId;
      }
      
      if (targetAuthorId) {
        const userIdx = users.findIndex(u => u.uid === targetAuthorId);
        if (userIdx !== -1) {
          users[userIdx].status = 'blocked';
          logNote += `Author ${users[userIdx].name} blocked.`;
        }
        
        // Hide their content too
        blogs.forEach(b => {
          if (b.authorId === targetAuthorId && b.status === 'published') {
            b.status = 'hidden';
          }
        });
      }
    }
    
    // Log administration action
    logs.push({
      logId: `log-${Math.random().toString(36).substring(2, 9)}`,
      adminId,
      action,
      targetType: report.targetType,
      targetId: report.targetId,
      note: `${logNote} Admin note: ${adminNote}`,
      createdAt: new Date().toISOString()
    });
    
    localStorage.setItem(DB_KEYS.REPORTS, JSON.stringify(reports));
    localStorage.setItem(DB_KEYS.BLOGS, JSON.stringify(blogs));
    localStorage.setItem(DB_KEYS.COMMENTS, JSON.stringify(comments));
    localStorage.setItem(DB_KEYS.USERS, JSON.stringify(users));
    localStorage.setItem(DB_KEYS.LOGS, JSON.stringify(logs));
    localStorage.setItem(DB_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
    
    return true;
  },

  // ==========================================
  // USER MODERATION (FOR ADMINS)
  // ==========================================
  
  getUsers: async () => {
    const users = JSON.parse(localStorage.getItem(DB_KEYS.USERS) || '[]');
    // Return all users (exclude credentials details if desired, keep it simple for mock)
    return users;
  },

  toggleUserStatus: async (uid, status, adminId) => {
    await new Promise(resolve => setTimeout(resolve, 400));
    const users = JSON.parse(localStorage.getItem(DB_KEYS.USERS) || '[]');
    const userIdx = users.findIndex(u => u.uid === uid);
    
    if (userIdx === -1) throw new Error('User not found.');
    users[userIdx].status = status; // 'active' or 'blocked'
    localStorage.setItem(DB_KEYS.USERS, JSON.stringify(users));
    
    // Log
    const logs = JSON.parse(localStorage.getItem(DB_KEYS.LOGS) || '[]');
    logs.push({
      logId: `log-${Math.random().toString(36).substring(2, 9)}`,
      adminId,
      action: status === 'blocked' ? 'block_user' : 'unblock_user',
      targetType: 'user',
      targetId: uid,
      note: `Admin set user status to ${status}.`,
      createdAt: new Date().toISOString()
    });
    localStorage.setItem(DB_KEYS.LOGS, JSON.stringify(logs));
    
    return true;
  },

  // ==========================================
  // CATEGORIES MANAGEMENT
  // ==========================================
  
  getCategories: async () => {
    const categories = JSON.parse(localStorage.getItem(DB_KEYS.CATEGORIES) || '[]');
    return categories.filter(c => c.isActive);
  },

  addCategory: async (name, description, icon, adminId) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const categories = JSON.parse(localStorage.getItem(DB_KEYS.CATEGORIES) || '[]');
    
    const slug = name.toLowerCase().trim().replace(/\s+/g, '-');
    if (categories.some(c => c.slug === slug)) {
      throw new Error('Category already exists.');
    }
    
    const newCategory = {
      categoryId: `cat-${Math.random().toString(36).substring(2, 9)}`,
      name,
      slug,
      description,
      icon: icon || 'Bookmark',
      isActive: true
    };
    
    categories.push(newCategory);
    localStorage.setItem(DB_KEYS.CATEGORIES, JSON.stringify(categories));
    
    // Log
    const logs = JSON.parse(localStorage.getItem(DB_KEYS.LOGS) || '[]');
    logs.push({
      logId: `log-${Math.random().toString(36).substring(2, 9)}`,
      adminId,
      action: 'add_category',
      targetType: 'category',
      targetId: newCategory.categoryId,
      note: `Admin added category: ${name}`,
      createdAt: new Date().toISOString()
    });
    localStorage.setItem(DB_KEYS.LOGS, JSON.stringify(logs));
    
    return newCategory;
  },

  // ==========================================
  // NOTIFICATIONS
  // ==========================================
  
  getNotifications: async (userId) => {
    const notifications = JSON.parse(localStorage.getItem(DB_KEYS.NOTIFICATIONS) || '[]');
    return notifications
      .filter(n => n.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  markNotificationsAsRead: async (userId) => {
    const notifications = JSON.parse(localStorage.getItem(DB_KEYS.NOTIFICATIONS) || '[]');
    notifications.forEach(n => {
      if (n.userId === userId) {
        n.isRead = true;
      }
    });
    localStorage.setItem(DB_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
    return true;
  },

  markNotificationAsRead: async (notificationId) => {
    const notifications = JSON.parse(localStorage.getItem(DB_KEYS.NOTIFICATIONS) || '[]');
    const idx = notifications.findIndex(n => n.notificationId === notificationId);
    if (idx !== -1) {
      notifications[idx].isRead = true;
      localStorage.setItem(DB_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
      return true;
    }
    return false;
  },

  // ==========================================
  // LOGS (ADMIN ONLY)
  // ==========================================
  
  getAdminLogs: async () => {
    const logs = JSON.parse(localStorage.getItem(DB_KEYS.LOGS) || '[]');
    const users = JSON.parse(localStorage.getItem(DB_KEYS.USERS) || '[]');
    
    return logs.map(l => {
      const admin = users.find(u => u.uid === l.adminId);
      return {
        ...l,
        adminName: admin ? admin.name : 'System'
      };
    }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  // ==========================================
  // BOOKMARKS (SAVED BLOGS)
  // ==========================================
  
  bookmarkBlog: async (blogId, userId) => {
    const bookmarks = JSON.parse(localStorage.getItem('bv_bookmarks') || '[]');
    const bookmarkIndex = bookmarks.findIndex(b => b.blogId === blogId && b.userId === userId);
    let isBookmarked = false;
    
    if (bookmarkIndex !== -1) {
      bookmarks.splice(bookmarkIndex, 1);
    } else {
      bookmarks.push({
        bookmarkId: `bkm-${Math.random().toString(36).substring(2, 9)}`,
        blogId,
        userId,
        createdAt: new Date().toISOString()
      });
      isBookmarked = true;
    }
    
    localStorage.setItem('bv_bookmarks', JSON.stringify(bookmarks));
    return isBookmarked;
  },

  hasBookmarked: (blogId, userId) => {
    if (!userId) return false;
    const bookmarks = JSON.parse(localStorage.getItem('bv_bookmarks') || '[]');
    return bookmarks.some(b => b.blogId === blogId && b.userId === userId);
  },

  getSavedBlogs: async (userId) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const bookmarks = JSON.parse(localStorage.getItem('bv_bookmarks') || '[]');
    const blogs = JSON.parse(localStorage.getItem(DB_KEYS.BLOGS) || '[]');
    const users = JSON.parse(localStorage.getItem(DB_KEYS.USERS) || '[]');
    
    const userBookmarks = bookmarks.filter(b => b.userId === userId);
    const savedBlogs = [];
    
    userBookmarks.forEach(b => {
      const blog = blogs.find(bl => bl.blogId === b.blogId && bl.status === 'published');
      if (blog) {
        const author = users.find(u => u.uid === blog.authorId);
        savedBlogs.push({
          ...blog,
          author: author ? { name: author.name, photoURL: author.photoURL, bio: author.bio } : { name: 'Unknown User', photoURL: '' }
        });
      }
    });
    
    return savedBlogs;
  },

  // ==========================================
  // READING HISTORY
  // ==========================================
  
  addToReadingHistory: async (blogId, userId) => {
    if (!userId) return;
    const history = JSON.parse(localStorage.getItem('bv_history') || '[]');
    const histIndex = history.findIndex(h => h.blogId === blogId && h.userId === userId);
    
    if (histIndex !== -1) {
      history[histIndex].viewedAt = new Date().toISOString();
    } else {
      history.push({
        historyId: `hist-${Math.random().toString(36).substring(2, 9)}`,
        blogId,
        userId,
        viewedAt: new Date().toISOString()
      });
    }
    
    localStorage.setItem('bv_history', JSON.stringify(history));
  },

  getReadingHistory: async (userId) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const history = JSON.parse(localStorage.getItem('bv_history') || '[]');
    const blogs = JSON.parse(localStorage.getItem(DB_KEYS.BLOGS) || '[]');
    const users = JSON.parse(localStorage.getItem(DB_KEYS.USERS) || '[]');
    
    const userHistory = history
      .filter(h => h.userId === userId)
      .sort((a, b) => new Date(b.viewedAt) - new Date(a.viewedAt));
      
    const historyBlogs = [];
    
    userHistory.forEach(h => {
      const blog = blogs.find(bl => bl.blogId === h.blogId && bl.status === 'published');
      if (blog) {
        const author = users.find(u => u.uid === blog.authorId);
        historyBlogs.push({
          ...blog,
          author: author ? { name: author.name, photoURL: author.photoURL, bio: author.bio } : { name: 'Unknown User', photoURL: '' },
          viewedAt: h.viewedAt
        });
      }
    });
    
    return historyBlogs;
  },

  // ==========================================
  // WRITER FOLLOWS SYSTEM
  // ==========================================
  
  toggleFollowWriter: async (writerId, userId) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const follows = JSON.parse(localStorage.getItem('bv_follows') || '[]');
    const users = JSON.parse(localStorage.getItem(DB_KEYS.USERS) || '[]');
    const notifications = JSON.parse(localStorage.getItem(DB_KEYS.NOTIFICATIONS) || '[]');
    
    const followIndex = follows.findIndex(f => f.writerId === writerId && f.userId === userId);
    let isFollowing = false;
    
    const follower = users.find(u => u.uid === userId);
    const followerName = follower ? follower.name : 'A reader';
    
    if (followIndex !== -1) {
      // Unfollow
      follows.splice(followIndex, 1);
    } else {
      // Follow
      follows.push({
        followId: `flw-${Math.random().toString(36).substring(2, 9)}`,
        writerId,
        userId,
        createdAt: new Date().toISOString()
      });
      isFollowing = true;
      
      // Notify writer
      if (writerId !== userId) {
        notifications.push({
          notificationId: `notif-${Math.random().toString(36).substring(2, 9)}`,
          userId: writerId,
          type: 'follow',
          message: `${followerName} started following you!`,
          relatedId: userId,
          isRead: false,
          createdAt: new Date().toISOString()
        });
        localStorage.setItem(DB_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
      }
    }
    
    localStorage.setItem('bv_follows', JSON.stringify(follows));
    return isFollowing;
  },

  isFollowingWriter: (writerId, userId) => {
    if (!userId) return false;
    const follows = JSON.parse(localStorage.getItem('bv_follows') || '[]');
    return follows.some(f => f.writerId === writerId && f.userId === userId);
  },

  getWriterStats: (writerId) => {
    const follows = JSON.parse(localStorage.getItem('bv_follows') || '[]');
    const blogs = JSON.parse(localStorage.getItem(DB_KEYS.BLOGS) || '[]');
    
    const followersCount = follows.filter(f => f.writerId === writerId).length;
    const writerBlogs = blogs.filter(b => b.authorId === writerId && b.status === 'published');
    const totalLikes = writerBlogs.reduce((acc, b) => acc + (b.likesCount || 0), 0);
    
    // Seed default base values for visual depth
    let baseFollowers = 0;
    let baseLikes = 0;
    if (writerId === 'user-sophia') {
      baseFollowers = 1200;
      baseLikes = 98;
    } else if (writerId === 'user-alex') {
      baseFollowers = 240;
      baseLikes = 145;
    } else if (writerId === 'user-admin') {
      baseFollowers = 15;
      baseLikes = 24;
    }
    
    return {
      followersCount: baseFollowers + followersCount,
      totalBlogs: writerBlogs.length,
      totalLikes: baseLikes + totalLikes
    };
  },

  // ==========================================
  // DRAFTS LIFECYCLE
  // ==========================================
  
  saveDraftBlog: async (blogId, data, authorId) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const blogs = JSON.parse(localStorage.getItem(DB_KEYS.BLOGS) || '[]');
    
    let draftId = blogId;
    const createdAt = new Date().toISOString();
    
    if (draftId) {
      const idx = blogs.findIndex(b => b.blogId === draftId);
      if (idx !== -1) {
        blogs[idx] = {
          ...blogs[idx],
          title: data.title,
          shortDescription: data.shortDescription,
          content: data.content,
          contentBlocks: data.contentBlocks || [],
          coverImageSource: data.coverImageSource || 'url',
          category: data.category,
          tags: data.tags || [],
          coverImageUrl: data.coverImageUrl || '',
          updatedAt: createdAt
        };
      } else {
        draftId = `draft-${Math.random().toString(36).substring(2, 9)}`;
        blogs.push({
          blogId: draftId,
          authorId,
          title: data.title || '',
          shortDescription: data.shortDescription || '',
          content: data.content || '',
          contentBlocks: data.contentBlocks || [],
          coverImageSource: data.coverImageSource || 'url',
          category: data.category || 'Technology',
          tags: data.tags || [],
          coverImageUrl: data.coverImageUrl || '',
          status: 'draft',
          createdAt,
          updatedAt: createdAt,
          editLockedAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
        });
      }
    } else {
      draftId = `draft-${Math.random().toString(36).substring(2, 9)}`;
      blogs.push({
        blogId: draftId,
        authorId,
        title: data.title || '',
        shortDescription: data.shortDescription || '',
        content: data.content || '',
        contentBlocks: data.contentBlocks || [],
        coverImageSource: data.coverImageSource || 'url',
        category: data.category || 'Technology',
        tags: data.tags || [],
        coverImageUrl: data.coverImageUrl || '',
        status: 'draft',
        createdAt,
        updatedAt: createdAt,
        editLockedAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
      });
    }
    
    localStorage.setItem(DB_KEYS.BLOGS, JSON.stringify(blogs));
    return draftId;
  },

  getDraftBlogs: async (authorId) => {
    const blogs = JSON.parse(localStorage.getItem(DB_KEYS.BLOGS) || '[]');
    return blogs.filter(b => b.authorId === authorId && b.status === 'draft');
  },

  // ==========================================
  // PINNED BLOG SYSTEM
  // ==========================================
  
  pinBlog: async (blogId, userId) => {
    const users = JSON.parse(localStorage.getItem(DB_KEYS.USERS) || '[]');
    const idx = users.findIndex(u => u.uid === userId);
    if (idx === -1) throw new Error('User not found');
    
    users[idx].pinnedBlogId = users[idx].pinnedBlogId === blogId ? null : blogId;
    localStorage.setItem(DB_KEYS.USERS, JSON.stringify(users));
    return users[idx].pinnedBlogId;
  },

  getPinnedBlog: async (userId) => {
    const users = JSON.parse(localStorage.getItem(DB_KEYS.USERS) || '[]');
    const blogs = JSON.parse(localStorage.getItem(DB_KEYS.BLOGS) || '[]');
    
    const user = users.find(u => u.uid === userId);
    if (!user || !user.pinnedBlogId) return null;
    
    const blog = blogs.find(b => b.blogId === user.pinnedBlogId && b.status === 'published');
    if (!blog) return null;
    
    return {
      ...blog,
      author: { name: user.name, photoURL: user.photoURL, bio: user.bio }
    };
  },

  // ==========================================
  // USER ACTIVITY & REPORTS
  // ==========================================
  
  getUserActivity: async (userId) => {
    const blogs = JSON.parse(localStorage.getItem(DB_KEYS.BLOGS) || '[]');
    const comments = JSON.parse(localStorage.getItem(DB_KEYS.COMMENTS) || '[]');
    const likes = JSON.parse(localStorage.getItem(DB_KEYS.LIKES) || '[]');
    const follows = JSON.parse(localStorage.getItem('bv_follows') || '[]');
    
    const activity = [];
    
    // Blogs published
    blogs.filter(b => b.authorId === userId && b.status === 'published').forEach(b => {
      activity.push({
        type: 'publish',
        message: `Published an article: "${b.title}"`,
        timestamp: b.createdAt
      });
    });
    
    // Comments written
    comments.filter(c => c.userId === userId && c.status === 'active').forEach(c => {
      const parentBlog = blogs.find(bl => bl.blogId === c.blogId);
      activity.push({
        type: 'comment',
        message: `Commented: "${c.text.substring(0, 30)}..." on "${parentBlog ? parentBlog.title : 'Deleted Blog'}"`,
        timestamp: c.createdAt
      });
    });
    
    // Likes given
    likes.filter(l => l.userId === userId).forEach(l => {
      const parentBlog = blogs.find(bl => bl.blogId === l.blogId);
      activity.push({
        type: 'like',
        message: `Liked article: "${parentBlog ? parentBlog.title : 'Deleted Blog'}"`,
        timestamp: l.createdAt
      });
    });
    
    // Follows
    follows.filter(f => f.userId === userId).forEach(f => {
      const users = JSON.parse(localStorage.getItem(DB_KEYS.USERS) || '[]');
      const followed = users.find(u => u.uid === f.writerId);
      activity.push({
        type: 'follow',
        message: `Started following ${followed ? followed.name : 'another writer'}`,
        timestamp: f.createdAt
      });
    });
    
    return activity.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  },

  getReportsForUser: async (userId) => {
    const reports = JSON.parse(localStorage.getItem(DB_KEYS.REPORTS) || '[]');
    const blogs = JSON.parse(localStorage.getItem(DB_KEYS.BLOGS) || '[]');
    const comments = JSON.parse(localStorage.getItem(DB_KEYS.COMMENTS) || '[]');
    
    const userReports = [];
    
    reports.forEach(r => {
      let authorId = '';
      if (r.targetType === 'blog') {
        const b = blogs.find(bl => bl.blogId === r.targetId);
        if (b) authorId = b.authorId;
      } else {
        const c = comments.find(co => co.commentId === r.targetId);
        if (c) authorId = c.userId;
      }
      
      if (authorId === userId) {
        userReports.push(r);
      }
    });
    
    return userReports;
  }
};
