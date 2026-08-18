import React, { useState, useEffect } from 'react';
import { apiRequest } from '../utils/api';
import { Sparkles, BrainCircuit, AlertTriangle, ShieldCheck, TrendingUp, Lightbulb, LineChart as ChartIcon, Zap } from 'lucide-react';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

export const AISpendingAnalysisPage = () => {
  const [aiData, setAiData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAIAnalysis();
  }, []);

  const fetchAIAnalysis = async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/ai/analysis');
      if (res.success) {
        setAiData(res);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>
        <BrainCircuit size={36} className="gradient-text" style={{ animation: 'pulse 1.5s infinite' }} />
        <p style={{ marginTop: '14px', fontWeight: '700' }}>Running Scikit-Learn Predictive & Anomaly Models...</p>
      </div>
    );
  }

  const predictions = aiData?.predictions || { forecast: [], historical_summary: [], projected_next_month: 0 };
  const anomalies = aiData?.anomalies || [];
  const insights = aiData?.insights || { financial_health_score: 80, savings_rate: 20, insights: [], smart_tips: [] };

  // Prepare Chart Data combining Historical Months & Predicted Future Months
  const histLabels = (predictions.historical_summary || []).map(h => h.period);
  const forecastLabels = (predictions.forecast || []).map(f => f.period);
  const allChartLabels = [...histLabels, ...forecastLabels];

  const histValues = (predictions.historical_summary || []).map(h => h.amount);
  // Pad forecast line with nulls for historical part so they connect smoothly
  const forecastValues = [...Array(Math.max(0, histValues.length - 1)).fill(null), histValues[histValues.length - 1] || 0, ...(predictions.forecast || []).map(f => f.predicted_amount)];

  const forecastChartData = {
    labels: allChartLabels,
    datasets: [
      {
        label: 'Historical Expenses ($)',
        data: [...histValues, ...Array(forecastLabels.length).fill(null)],
        borderColor: 'var(--accent-primary)',
        backgroundColor: 'rgba(99, 102, 241, 0.15)',
        fill: true,
        tension: 0.3,
        pointRadius: 5
      },
      {
        label: 'AI Forecasted Expenses ($)',
        data: forecastValues,
        borderColor: '#ec4899',
        borderDash: [6, 6],
        backgroundColor: 'rgba(236, 72, 153, 0.1)',
        fill: true,
        tension: 0.3,
        pointRadius: 6,
        pointBackgroundColor: '#ec4899'
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: { color: 'var(--text-secondary)', font: { family: 'Plus Jakarta Sans', weight: '600' } }
      }
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: 'var(--text-muted)' } },
      y: { grid: { color: 'rgba(156,163,175,0.1)' }, ticks: { color: 'var(--text-muted)' } }
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: '800', marginBottom: '4px' }}>AI Spending Analysis & ML Engine</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Scikit-Learn linear regression forecasting, IsolationForest anomaly detection, and smart saving recommendations</p>
        </div>

        <button onClick={fetchAIAnalysis} className="btn btn-secondary btn-sm">
          <Zap size={16} color="var(--accent-primary)" /> Re-train & Analyze
        </button>
      </div>

      {/* Metric Banners */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{ fontSize: '0.82rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Projected Next Month Expense</div>
          <div style={{ fontSize: '2rem', fontWeight: '800', color: '#ec4899', marginTop: '6px' }}>
            ${predictions.projected_next_month.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Spending Trend: <strong style={{ textTransform: 'capitalize' }}>{predictions.trend}</strong> ({predictions.confidence} confidence)
          </div>
        </div>

        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{ fontSize: '0.82rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Financial Health Score</div>
          <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--accent-emerald)', marginTop: '6px' }}>
            {insights.financial_health_score} / 100
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Savings Rate: <strong>{insights.savings_rate}%</strong> (${insights.net_savings?.toLocaleString()} saved)
          </div>
        </div>

        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{ fontSize: '0.82rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Anomalies Flagged</div>
          <div style={{ fontSize: '2rem', fontWeight: '800', color: anomalies.length > 0 ? 'var(--accent-amber)' : 'var(--accent-cyan)', marginTop: '6px' }}>
            {anomalies.length} Transactions
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            {anomalies.length > 0 ? 'IsolationForest detected spending spikes' : 'All transactions within standard variance'}
          </div>
        </div>
      </div>

      {/* ML Forecast Graph */}
      <div className="glass-card" style={{ padding: '28px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <BrainCircuit size={22} color="#ec4899" /> Scikit-Learn Expense Regression Forecast
            </h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Polynomial features fitted on historical cash outflows</p>
          </div>
        </div>

        <div style={{ height: '340px', position: 'relative' }}>
          <Line data={forecastChartData} options={chartOptions} />
        </div>
      </div>

      {/* Anomaly Detection Section */}
      <div>
        <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertTriangle size={20} color="var(--accent-amber)" /> IsolationForest Unusual Spending Alerts
        </h3>

        {anomalies.length === 0 ? (
          <div className="glass-card" style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            ✅ No unusual expense spikes or anomalies detected in your recent transaction history.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
            {anomalies.map((anom) => (
              <div key={anom.id} className="glass-card" style={{ padding: '20px', borderLeft: '4px solid var(--accent-amber)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h4 style={{ fontSize: '1rem', fontWeight: '700' }}>{anom.title}</h4>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{anom.date} • {anom.category_name}</span>
                  </div>
                  <span className="badge badge-warning">
                    Score: {anom.anomaly_score * 100}%
                  </span>
                </div>

                <div style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--accent-rose)' }}>
                  ${anom.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </div>

                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', background: 'var(--bg-glass)', padding: '10px', borderRadius: '8px' }}>
                  ⚠️ {anom.reason}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Smart Saving Recommendations */}
      <div className="glass-card" style={{ padding: '28px' }}>
        <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Lightbulb size={22} color="var(--accent-primary)" /> Personalized Financial Recommendations
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
          {insights.smart_tips?.map((tip, i) => (
            <div key={i} style={{ padding: '16px', borderRadius: '12px', background: 'var(--bg-glass)', border: '1px solid var(--glass-border)', fontSize: '0.9rem', color: 'var(--text-primary)', lineHeight: '1.5' }}>
              💡 {tip}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
