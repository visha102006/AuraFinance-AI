import React from 'react';
import { Sparkles, Shield, Heart } from 'lucide-react';

export const Footer = () => {
  return (
    <footer style={{
      borderTop: '1px solid var(--glass-border)',
      padding: '32px 24px',
      marginTop: 'auto',
      background: 'var(--bg-secondary)',
      fontSize: '0.85rem',
      color: 'var(--text-muted)'
    }}>
      <div style={{ maxWidth: '1600px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '700', color: 'var(--text-primary)' }}>
          <Sparkles size={16} color="var(--accent-primary)" />
          <span>AuraFinance AI</span> — Next-Gen Personal Finance & Spending Engine
        </div>
        <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <a href="#features" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Features</a>
          <a href="#about" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>About System</a>
          <a href="#contact" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Contact & Feedback</a>
          <span style={{ color: 'var(--text-muted)' }}>Secure 256-bit JWT Encryption</span>
        </div>
        <div style={{ textAlign: 'center', fontSize: '0.78rem' }}>
          © {new Date().getFullYear()} AuraFinance AI System. All rights reserved. Built with React, Flask & Scikit-Learn.
        </div>
      </div>
    </footer>
  );
};
