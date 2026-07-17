import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowRight } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          
          {/* Brand Column */}
          <div>
            <Link to="/" style={{
              fontSize: '1.6rem',
              fontWeight: 800,
              fontFamily: 'var(--font-heading)',
              background: 'linear-gradient(135deg, var(--primary), var(--accent-purple))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              letterSpacing: '-0.5px',
              display: 'inline-block',
              marginBottom: '1rem'
            }}>
              BlogVerse
            </Link>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.65, marginBottom: '1.25rem' }}>
              A creative writing community for students, developers, creators, and everyday readers. Share your thoughts with the world.
            </p>
            <a href="mailto:hello@blogverse.com" className="footer-link" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Mail size={14} /> hello@blogverse.com
            </a>
          </div>

          {/* Explore Links */}
          <div>
            <h4 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '1.25rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-primary)' }}>Explore</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <Link to="/blogs" className="footer-link">All Blogs</Link>
              <Link to="/explore" className="footer-link">Discover</Link>
              <Link to="/categories" className="footer-link">Category Hub</Link>
              <Link to="/writers" className="footer-link">Writers Directory</Link>
              <Link to="/about" className="footer-link">About Us</Link>
            </div>
          </div>

          {/* Platform Links */}
          <div>
            <h4 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '1.25rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-primary)' }}>Platform</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <Link to="/write" className="footer-link">Write a Post</Link>
              <Link to="/dashboard" className="footer-link">Creator Dashboard</Link>
              <Link to="/settings" className="footer-link">Account Settings</Link>
              <Link to="/notifications" className="footer-link">Notifications</Link>
            </div>
          </div>

          {/* Newsletter Mini */}
          <div>
            <h4 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '1.25rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-primary)' }}>Stay Updated</h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.55, marginBottom: '1rem' }}>
              Get weekly highlights and creator updates delivered to your inbox.
            </p>
            <Link to="/" className="footer-link" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontWeight: 600, color: 'var(--primary)' }}>
              Subscribe to Newsletter <ArrowRight size={14} />
            </Link>
          </div>

        </div>

        {/* Copyright Bar */}
        <div style={{
          marginTop: '3rem',
          paddingTop: '1.5rem',
          borderTop: '1px solid var(--border-color)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          fontSize: '0.8rem',
          color: 'var(--text-muted)'
        }}>
          <span>© {new Date().getFullYear()} BlogVerse. All rights reserved.</span>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <a href="#" className="footer-link">Privacy Policy</a>
            <a href="#" className="footer-link">Terms of Service</a>
            <a href="#" className="footer-link">Cookie Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
