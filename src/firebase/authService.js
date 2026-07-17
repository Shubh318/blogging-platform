import { DB_KEYS } from './firebaseConfig';

const SESSION_KEY = 'bv_session_user';

export const authService = {
  /**
   * Logs in a user by verifying email and password against the localStorage database.
   * @param {string} email 
   * @param {string} password 
   * @returns {Promise<object>} The logged-in user object.
   */
  login: async (email, password) => {
    // Artificial latency for realism
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const users = JSON.parse(localStorage.getItem(DB_KEYS.USERS) || '[]');
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (!user) {
      throw new Error('User not found with this email.');
    }
    if (user.password !== password) {
      throw new Error('Incorrect password. Please try again.');
    }
    if (user.status === 'blocked') {
      throw new Error('This account has been suspended by the administrator.');
    }
    
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
    return user;
  },

  /**
   * Registers a new user.
   * @param {string} name 
   * @param {string} email 
   * @param {string} password 
   * @returns {Promise<object>} The newly registered user object.
   */
  register: async (name, email, password) => {
    await new Promise(resolve => setTimeout(resolve, 600));
    
    const users = JSON.parse(localStorage.getItem(DB_KEYS.USERS) || '[]');
    const emailExists = users.some(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (emailExists) {
      throw new Error('An account already exists with this email.');
    }
    
    const newUser = {
      uid: `user-${Math.random().toString(36).substring(2, 9)}`,
      name,
      email,
      password, // Plain text for mock project
      photoURL: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(name)}`,
      bio: 'New BlogVerse writer. Ready to share ideas!',
      socialLinks: { github: '', linkedin: '', website: '' },
      role: 'user',
      status: 'active',
      createdAt: new Date().toISOString(),
      totalBlogs: 0,
      totalLikes: 0
    };
    
    users.push(newUser);
    localStorage.setItem(DB_KEYS.USERS, JSON.stringify(users));
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(newUser));
    return newUser;
  },

  /**
   * Ends user session.
   */
  logout: async () => {
    sessionStorage.removeItem(SESSION_KEY);
  },

  /**
   * Retrieves active session details.
   */
  getCurrentUser: () => {
    const session = sessionStorage.getItem(SESSION_KEY);
    if (!session) return null;
    
    // Fetch fresh copy from localStorage to ensure up-to-date data (e.g. bio, stats)
    const current = JSON.parse(session);
    const users = JSON.parse(localStorage.getItem(DB_KEYS.USERS) || '[]');
    const freshUser = users.find(u => u.uid === current.uid);
    
    if (freshUser && freshUser.status === 'blocked') {
      sessionStorage.removeItem(SESSION_KEY);
      return null;
    }
    
    return freshUser || current;
  },

  /**
   * Updates user profile fields.
   * @param {string} uid 
   * @param {object} updates 
   */
  updateProfile: async (uid, updates) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const users = JSON.parse(localStorage.getItem(DB_KEYS.USERS) || '[]');
    const userIndex = users.findIndex(u => u.uid === uid);
    
    if (userIndex === -1) {
      throw new Error('User does not exist.');
    }
    
    const updatedUser = {
      ...users[userIndex],
      ...updates,
      socialLinks: {
        ...users[userIndex].socialLinks,
        ...updates.socialLinks
      }
    };
    
    users[userIndex] = updatedUser;
    localStorage.setItem(DB_KEYS.USERS, JSON.stringify(users));
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(updatedUser));
    return updatedUser;
  }
};
