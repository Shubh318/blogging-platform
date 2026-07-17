import React from 'react';
import { Compass, BookOpen, Users, ShieldCheck, Mail, ArrowRight } from 'lucide-react';

export default function About() {
  return (
    <div className="container" style={{ padding: '3rem 1.5rem 5rem', maxWidth: '800px' }}>
      
      {/* Hero Brand Section */}
      <section style={{ textAlign: 'center', marginBottom: '4rem' }}>
        <h1 style={{
          fontSize: '2.8rem',
          fontWeight: 900,
          background: 'linear-gradient(135deg, var(--primary), var(--accent))',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: '1rem',
          letterSpacing: '-0.5px'
        }}>
          About BlogVerse
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem', lineHeight: 1.5 }}>
          A modern publishing platform designed to connect software engineers, technical content creators, and global readers.
        </p>
      </section>

      {/* Core Values / Features */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem', marginBottom: '4rem' }}>
        
        <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start' }}>
          <div style={{
            padding: '0.75rem',
            borderRadius: '50%',
            backgroundColor: 'var(--primary-light)',
            color: 'var(--primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <BookOpen size={24} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '0.5rem' }}>Our Mission</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
              We believe in removing friction from writing. BlogVerse provides a clean, distraction-free blogging space modeled after Medium's reading experience and Hashnode's technical layout to give creators maximum reach.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start' }}>
          <div style={{
            padding: '0.75rem',
            borderRadius: '50%',
            backgroundColor: 'rgba(22, 163, 74, 0.1)',
            color: 'var(--success)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Users size={24} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '0.5rem' }}>Direct-Publish Ecosystem</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
              BlogVerse operates on a direct-publish workflow. Writers can post instantly without delays, while comments undergo active profanity blocking and crowd-sourced reporting systems to ensure platform safety.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start' }}>
          <div style={{
            padding: '0.75rem',
            borderRadius: '50%',
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            color: 'var(--danger)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <ShieldCheck size={24} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '0.5rem' }}>Community Moderation</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
              To protect our users, we empower administrators with rich moderation dashboards to review reported content, toggle post visibilities, block abusive accounts, and audit all action logs in real-time.
            </p>
          </div>
        </div>

      </section>

      {/* Guidelines Section */}
      <section className="glass" style={{ padding: '2.5rem', borderRadius: '16px', marginBottom: '4rem' }}>
        <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ShieldCheck size={20} className="text-primary" /> Community Guidelines
        </h3>
        
        <ul style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem',
          fontSize: '0.95rem',
          color: 'var(--text-secondary)',
          paddingLeft: '1.25rem'
        }}>
          <li>Be respectful and constructive when commenting on other creators' blogs.</li>
          <li>Ensure all published articles are relevant to their selected category (e.g. Coding, AI, Motivation).</li>
          <li>Avoid publishing plagiarized work, clickbait, or promotional spam campaigns.</li>
          <li>Report suspicious articles or inappropriate comments to help our administration review them.</li>
        </ul>
      </section>

      {/* Support / Contact Section */}
      <section style={{
        textAlign: 'center',
        padding: '3rem 1.5rem',
        borderRadius: '16px',
        backgroundColor: 'var(--bg-tertiary)',
        border: '1px solid var(--border-color)'
      }}>
        <Mail size={32} className="text-primary" style={{ marginBottom: '1rem' }} />
        <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '0.5rem' }}>Need Support or Guidelines Help?</h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: '1.5rem', maxWidth: '480px', margin: '0 auto 1.5rem' }}>
          Have questions about your account status, writing formats, or want to report a bug? Reach out to our internship presentation support desk.
        </p>
        <a href="mailto:support@blogverse.com" className="btn btn-primary" style={{ gap: '0.3rem' }}>
          Contact Support <ArrowRight size={16} />
        </a>
      </section>

    </div>
  );
}
