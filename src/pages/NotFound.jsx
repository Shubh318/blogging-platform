import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldQuestion } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="container" style={{
      padding: '8rem 1.5rem',
      textAlign: 'center',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '1.5rem'
    }}>
      <ShieldQuestion size={64} className="text-muted" style={{ animation: 'pulseGlow 2s infinite' }} />
      <h1 style={{ fontSize: '3rem', fontWeight: 900 }}>404 - Page Not Found</h1>
      <p style={{ color: 'var(--text-secondary)', maxWidth: '480px', fontSize: '1.1rem' }}>
        The article or dashboard page you are looking for has been moved, deleted, or does not exist.
      </p>
      <Link to="/" className="btn btn-primary" style={{ marginTop: '1rem' }}>
        Return to Homepage
      </Link>
    </div>
  );
}
