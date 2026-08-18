import React from 'react';
import { Sparkles, AlertTriangle, ShieldCheck, TrendingDown, Repeat, Lightbulb } from 'lucide-react';

export const AIInsightCard = ({ data }) => {
  if (!data) return null;

  const { financial_health_score, savings_rate, net_savings, insights, smart_tips } = data;

  const getScoreColor = (score) => {
    if (score >= 80) return 'var(--accent-emerald)';
    if (score >= 60) return 'var(--accent-cyan)';
    if (score >= 40) return 'var(--accent-amber)';
    return 'var(--accent-rose)';
  };

  return (
    <div className="glass-card" style={{ padding: '24px', borderLeft: '4px solid var(--accent-primary)' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'linear-gradient(135deg, #a855f7, #ec4899)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Sparkles size={20} color="#fff" />
          </div>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700' }}>AI Financial Advisor & Insights</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Automated spending behavior & ML rule engine</p>
          </div>
        </div>

        {/* Score Badge */}
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Financial Health</div>
          <div style={{ fontSize: '1.4rem', fontWeight: '800', color: getScoreColor(financial_health_score) }}>
            {financial_health_score}/100
          </div>
        </div>
      </div>

      {/* Insights Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px', marginBottom: '20px' }}>
        {insights && insights.map((item, index) => {
          let IconComponent = Sparkles;
          if (item.icon === 'alert-triangle') IconComponent = AlertTriangle;
          if (item.icon === 'shield-check') IconComponent = ShieldCheck;
          if (item.icon === 'trending-down') IconComponent = TrendingDown;
          if (item.icon === 'repeat') IconComponent = Repeat;

          return (
            <div key={index} style={{
              padding: '16px',
              borderRadius: '12px',
              background: 'var(--bg-glass)',
              border: '1px solid var(--glass-border)',
              display: 'flex',
              gap: '12px',
              alignItems: 'flex-start'
            }}>
              <div style={{
                padding: '8px',
                borderRadius: '8px',
                background: item.type === 'danger' ? 'rgba(244,63,94,0.15)' : (item.type === 'warning' ? 'rgba(245,158,11,0.15)' : 'rgba(16,185,129,0.15)'),
                color: item.type === 'danger' ? 'var(--accent-rose)' : (item.type === 'warning' ? 'var(--accent-amber)' : 'var(--accent-emerald)')
              }}>
                <IconComponent size={18} />
              </div>
              <div>
                <div style={{ fontSize: '0.9rem', fontWeight: '700', marginBottom: '4px' }}>{item.title}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>{item.description}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Smart Tip */}
      {smart_tips && smart_tips.length > 0 && (
        <div style={{
          padding: '12px 16px',
          borderRadius: '10px',
          background: 'rgba(99, 102, 241, 0.08)',
          border: '1px solid rgba(99, 102, 241, 0.2)',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontSize: '0.85rem'
        }}>
          <Lightbulb size={18} color="var(--accent-primary)" style={{ flexShrink: 0 }} />
          <span><strong>Pro Tip:</strong> {smart_tips[0]}</span>
        </div>
      )}
    </div>
  );
};
