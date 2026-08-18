import React from 'react';

export const StatCard = ({ title, amount, icon: Icon, color, trend, trendValue, subtitle }) => {
  return (
    <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '12px', position: 'relative', overflow: 'hidden' }}>
      {/* Background Accent Glow */}
      <div style={{
        position: 'absolute',
        top: '-20px',
        right: '-20px',
        width: '100px',
        height: '100px',
        borderRadius: '50%',
        background: color,
        opacity: 0.12,
        filter: 'blur(30px)',
        pointerEvents: 'none'
      }} />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: '0.88rem', fontWeight: '600', color: 'var(--text-secondary)' }}>{title}</span>
        <div style={{
          width: '42px',
          height: '42px',
          borderRadius: '12px',
          background: `rgba(255,255,255,0.06)`,
          border: `1px solid rgba(255,255,255,0.1)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: color
        }}>
          {Icon && <Icon size={22} />}
        </div>
      </div>

      <div style={{ fontSize: '2rem', fontWeight: '800', letterSpacing: '-0.5px', color: 'var(--text-primary)' }}>
        {typeof amount === 'number' ? `$${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : amount}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.82rem', marginTop: '4px' }}>
        {trend && (
          <span style={{
            fontWeight: '700',
            color: trend === 'up' ? 'var(--accent-emerald)' : (trend === 'down' ? 'var(--accent-rose)' : 'var(--text-secondary)')
          }}>
            {trend === 'up' ? '↑' : (trend === 'down' ? '↓' : '→')} {trendValue}
          </span>
        )}
        <span style={{ color: 'var(--text-muted)' }}>{subtitle || 'vs last month'}</span>
      </div>
    </div>
  );
};
