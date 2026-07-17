import React, { useState } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import LoginModal from './components/LoginModal';
import MobileBottomNav from './components/MobileBottomNav';

// Pages
import Home from './pages/Home';
import Blogs from './pages/Blogs';
import BlogDetail from './pages/BlogDetail';
import WriteBlog from './pages/WriteBlog';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import Notifications from './pages/Notifications';
import AdminDashboard from './pages/AdminDashboard';
import Explore from './pages/Explore';
import Categories from './pages/Categories';
import Community from './pages/Community';
import Challenges from './pages/Challenges';
import Badges from './pages/Badges';
import Groups from './pages/Groups';
import GroupDetail from './pages/GroupDetail';
import Writers from './pages/Writers';
import About from './pages/About';
import NotFound from './pages/NotFound';

export default function App() {
  const [loginOpen, setLoginOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      minHeight: '100vh',
      backgroundColor: 'var(--bg-primary)',
      color: 'var(--text-primary)',
      transition: 'background-color 0.3s, color 0.3s'
    }}>
      {/* Global Navigation Header */}
      <Navbar onOpenLogin={() => setLoginOpen(true)} />

      {/* Global Floating Back Button (hidden on Homepage) */}
      {location.pathname !== '/' && (
        <button 
          onClick={() => navigate(-1)}
          className="floating-back-btn"
          title="Go Back"
          aria-label="Go Back"
        >
          <ArrowLeft size={20} />
        </button>
      )}

      {/* Main Pages Canvas */}
      <main style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
        <Routes>
          <Route path="/" element={<Home onOpenLogin={() => setLoginOpen(true)} />} />
          <Route path="/blogs" element={<Blogs />} />
          <Route path="/blog/:slug" element={<BlogDetail onOpenLogin={() => setLoginOpen(true)} />} />
          <Route path="/write" element={<WriteBlog />} />
          <Route path="/edit/:id" element={<WriteBlog />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile/:username" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/admin" element={<AdminDashboard />} />
          
          {/* New Front Pages Routes */}
          <Route path="/explore" element={<Explore />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/community" element={<Community />} />
          <Route path="/community/challenges" element={<Challenges />} />
          <Route path="/community/badges" element={<Badges />} />
          <Route path="/community/groups" element={<Groups />} />
          <Route path="/community/groups/:groupSlug" element={<GroupDetail />} />
          <Route path="/writers" element={<Writers />} />
          <Route path="/about" element={<About />} />
          
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      {/* Global Footer */}
      <Footer />

      {/* Mobile Bottom Navigation Bar (displays < 768px via media rules) */}
      <MobileBottomNav onOpenLogin={() => setLoginOpen(true)} />

      {/* Global Authenticator Dialog Overlay */}
      <LoginModal isOpen={loginOpen} onClose={() => setLoginOpen(false)} />
    </div>
  );
}
