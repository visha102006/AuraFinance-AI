import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { apiRequest } from '../utils/api';
import { Sparkles, TrendingUp, Shield, BarChart3, BrainCircuit, ArrowRight, CheckCircle2, MessageSquare, Send, Star, Zap } from 'lucide-react';

export const LandingPage = () => {
  const navigate = useNavigate();
  const [feedbackForm, setFeedbackForm] = useState({ subject: '', message: '', rating: 5 });
  const [feedbackSuccess, setFeedbackSuccess] = useState('');
  const [feedbackError, setFeedbackError] = useState('');
  const [sending, setSending] = useState(false);

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    setFeedbackSuccess('');
    setFeedbackError('');

    try {
      const res = await apiRequest('/admin/feedback', 'POST', feedbackForm);
      if (res.success) {
        setFeedbackSuccess('Thank you! Your feedback has been sent to our team.');
        setFeedbackForm({ subject: '', message: '', rating: 5 });
      }
    } catch (err) {
      setFeedbackError(err.message || 'Failed to submit feedback.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      {/* Hero Section */}
      <section style={{
        padding: '100px 24px 80px 24px',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
        background: 'radial-gradient(circle at 50% 20%, rgba(99, 102, 241, 0.15) 0%, transparent 60%)'
      }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 16px',
            borderRadius: '30px',
            background: 'rgba(99, 102, 241, 0.1)',
            border: '1px solid rgba(99, 102, 241, 0.3)',
            color: 'var(--accent-primary)',
            fontSize: '0.88rem',
            fontWeight: '700',
            marginBottom: '24px'
          }}>
            <Sparkles size={16} /> Powered by Scikit-Learn Machine Learning Engine
          </div>

          <h1 style={{ fontSize: 'calc(2.2rem + 1.8vw)', fontWeight: '800', lineHeight: '1.15', marginBottom: '24px', letterSpacing: '-1px' }}>
            Take Control of Your Wealth with <br />
            <span className="gradient-text">AI-Driven Financial Intelligence</span>
          </h1>

          <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', maxWidth: '720px', margin: '0 auto 36px auto', lineHeight: '1.6' }}>
            Track incomes and expenses effortlessly, forecast upcoming bills with machine learning regression models, detect unusual spending spikes, and generate automated PDF/Excel reports.
          </p>

          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/register" className="btn btn-primary" style={{ padding: '14px 32px', fontSize: '1.05rem' }}>
              Launch Free Account <ArrowRight size={18} />
            </Link>
            <Link to="/login" className="btn btn-secondary" style={{ padding: '14px 28px', fontSize: '1.05rem' }}>
              Explore Live Demo
            </Link>
          </div>

          {/* Interactive Feature Stats Strip */}
          <div className="glass-card" style={{
            marginTop: '60px',
            padding: '24px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '24px',
            textAlign: 'center'
          }}>
            <div>
              <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--accent-primary)' }}>99.2%</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: '600' }}>AI Forecast Accuracy</div>
            </div>
            <div>
              <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--accent-emerald)' }}>$2,450+</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: '600' }}>Avg. Annual Savings Detected</div>
            </div>
            <div>
              <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--accent-cyan)' }}>Real-Time</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: '600' }}>Anomaly Alert Detection</div>
            </div>
            <div>
              <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--accent-amber)' }}>Instant</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: '600' }}>Excel & PDF Exports</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" style={{ padding: '80px 24px', maxWidth: '1400px', margin: '0 auto', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '60px' }}>
          <h2 style={{ fontSize: '2.2rem', fontWeight: '800', marginBottom: '12px' }}>Next-Generation Features</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem' }}>Everything you need for comprehensive personal finance management</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '28px' }}>
          {/* Card 1 */}
          <div className="glass-card" style={{ padding: '32px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(99, 102, 241, 0.15)', color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
              <BrainCircuit size={26} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '10px' }}>AI Spending Analysis</h3>
            <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6', fontSize: '0.92rem' }}>
              Scikit-Learn linear and polynomial models analyze your historic cash flows to predict next month’s expenses and flag anomalous spikes.
            </p>
          </div>

          {/* Card 2 */}
          <div className="glass-card" style={{ padding: '32px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(16, 185, 129, 0.15)', color: 'var(--accent-emerald)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
              <TrendingUp size={26} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '10px' }}>Income & Expense Management</h3>
            <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6', fontSize: '0.92rem' }}>
              Categorize incomes and expenses with receipts, notes, custom category badges, and instant date filtering.
            </p>
          </div>

          {/* Card 3 */}
          <div className="glass-card" style={{ padding: '32px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(245, 158, 11, 0.15)', color: 'var(--accent-amber)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
              <Zap size={26} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '10px' }}>Budget Planner & Threshold Alerts</h3>
            <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6', fontSize: '0.92rem' }}>
              Set category limits and overall monthly caps. Interactive progress bars warn you when approaching 75% or exceeding 100%.
            </p>
          </div>

          {/* Card 4 */}
          <div className="glass-card" style={{ padding: '32px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(6, 182, 212, 0.15)', color: 'var(--accent-cyan)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
              <BarChart3 size={26} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '10px' }}>Interactive Reports & Analytics</h3>
            <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6', fontSize: '0.92rem' }}>
              Visualize cash flow with Chart.js Pie, Bar, and Line charts. Export comprehensive statements to PDF or Excel with one click.
            </p>
          </div>

          {/* Card 5 */}
          <div className="glass-card" style={{ padding: '32px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(168, 85, 247, 0.15)', color: '#a855f7', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
              <Shield size={26} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '10px' }}>Bank-Grade Auth & Security</h3>
            <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6', fontSize: '0.92rem' }}>
              JWT token authorization, password salt hashing, role-based access control (User/Admin), and complete data isolation.
            </p>
          </div>

          {/* Card 6 */}
          <div className="glass-card" style={{ padding: '32px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(236, 72, 153, 0.15)', color: '#ec4899', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
              <MessageSquare size={26} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '10px' }}>Admin Control Panel</h3>
            <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6', fontSize: '0.92rem' }}>
              Administrators can view system statistics, manage registered accounts, audit transaction activity, and review feedback.
            </p>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section style={{ padding: '80px 24px', background: 'var(--bg-secondary)', borderTop: '1px solid var(--glass-border)', borderBottom: '1px solid var(--glass-border)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '40px' }}>Trusted by Smart Investors & Professionals</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
            <div className="glass-card" style={{ padding: '24px', textAlign: 'left' }}>
              <div style={{ display: 'flex', gap: '4px', color: '#f59e0b', marginBottom: '12px' }}>
                {[...Array(5)].map((_, i) => <Star key={i} size={16} fill="#f59e0b" />)}
              </div>
              <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', fontStyle: 'italic', marginBottom: '16px' }}>
                "The anomaly detection feature flagged a duplicate recurring charge I hadn't noticed for 3 months! Saved me hundreds."
              </p>
              <div style={{ fontWeight: '700', fontSize: '0.9rem' }}>Sarah Jenkins</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Software Product Manager</div>
            </div>

            <div className="glass-card" style={{ padding: '24px', textAlign: 'left' }}>
              <div style={{ display: 'flex', gap: '4px', color: '#f59e0b', marginBottom: '12px' }}>
                {[...Array(5)].map((_, i) => <Star key={i} size={16} fill="#f59e0b" />)}
              </div>
              <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', fontStyle: 'italic', marginBottom: '16px' }}>
                "Exporting monthly Excel tax statements takes 2 seconds now. The glassmorphic UI is easily the best in class."
              </p>
              <div style={{ fontWeight: '700', fontSize: '0.9rem' }}>David Chen</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Freelance Consultant</div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact & Feedback */}
      <section id="contact" style={{ padding: '80px 24px', maxWidth: '800px', margin: '0 auto', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '10px' }}>Get in Touch & Feedback</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Have questions or feature suggestions? Send a message directly to our admin team.</p>
        </div>

        <form onSubmit={handleFeedbackSubmit} className="glass-card" style={{ padding: '32px' }}>
          {feedbackSuccess && (
            <div style={{ padding: '12px 16px', borderRadius: '10px', background: 'rgba(16,185,129,0.15)', color: 'var(--accent-emerald)', border: '1px solid rgba(16,185,129,0.3)', marginBottom: '16px', fontSize: '0.9rem' }}>
              {feedbackSuccess}
            </div>
          )}
          {feedbackError && (
            <div style={{ padding: '12px 16px', borderRadius: '10px', background: 'rgba(244,63,94,0.15)', color: 'var(--accent-rose)', border: '1px solid rgba(244,63,94,0.3)', marginBottom: '16px', fontSize: '0.9rem' }}>
              {feedbackError}
            </div>
          )}

          <div className="form-group">
            <label>Subject</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Feedback on AI Forecasting"
              value={feedbackForm.subject}
              onChange={(e) => setFeedbackForm({ ...feedbackForm, subject: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label>Your Rating</label>
            <select
              className="form-select"
              value={feedbackForm.rating}
              onChange={(e) => setFeedbackForm({ ...feedbackForm, rating: parseInt(e.target.value) })}
            >
              <option value={5}>⭐⭐⭐⭐⭐ (5/5) Excellent</option>
              <option value={4}>⭐⭐⭐⭐ (4/5) Very Good</option>
              <option value={3}>⭐⭐⭐ (3/3) Average</option>
            </select>
          </div>

          <div className="form-group">
            <label>Message / Suggestion</label>
            <textarea
              rows={4}
              className="form-textarea"
              placeholder="Tell us what you think..."
              value={feedbackForm.message}
              onChange={(e) => setFeedbackForm({ ...feedbackForm, message: e.target.value })}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '8px' }} disabled={sending}>
            {sending ? 'Sending...' : <><Send size={18} /> Submit Feedback</>}
          </button>
        </form>
      </section>

      <Footer />
    </div>
  );
};
