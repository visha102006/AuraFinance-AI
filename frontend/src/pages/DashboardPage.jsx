import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../utils/api';
import { StatCard } from '../components/StatCard';
import { AIInsightCard } from '../components/AIInsightCard';
import { TrendingUp, TrendingDown, Wallet, Target, Sparkles, ArrowRight, Calendar, PlusCircle, AlertCircle } from 'lucide-react';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Tooltip, Legend, Filler);

export const DashboardPage = () => {
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [aiData, setAiData] = useState(null);
  const [budgetSummary, setBudgetSummary] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [analyticsRes, transactionsRes, aiRes, budgetRes] = await Promise.all([
        apiRequest('/reports/analytics'),
        apiRequest('/recent-transactions?limit=6'),
        apiRequest('/ai/analysis'),
        apiRequest('/budgets')
      ]);

      if (analyticsRes.success) setAnalytics(analyticsRes);
      if (transactionsRes.success) setRecentTransactions(transactionsRes.transactions);
      if (aiRes.success) setAiData(aiRes);
      if (budgetRes.success) setBudgetSummary(budgetRes.summary);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const totalIncome = aiData?.summary?.total_income || 0;
  const totalExpense = aiData?.summary?.total_expense || 0;
  const netBalance = aiData?.summary?.net_balance || 0;
  const totalBudget = budgetSummary?.total_budget || 0;

  // Bar Chart Data (Incomes vs Expenses comparison)
  const barChartData = {
    labels: analytics?.bar_chart?.labels || [],
    datasets: [
      {
        label: 'Income ($)',
        data: analytics?.bar_chart?.income || [],
        backgroundColor: 'rgba(16, 185, 129, 0.75)',
        borderRadius: 8,
      },
      {
        label: 'Expenses ($)',
        data: analytics?.bar_chart?.expense || [],
        backgroundColor: 'rgba(244, 63, 94, 0.75)',
        borderRadius: 8,
      }
    ]
  };

  const barChartOptions = {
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

  if (loading) {
    return (
      <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>
        <Sparkles size={32} className="gradient-text" style={{ animation: 'spin 2s infinite linear' }} />
        <p style={{ marginTop: '12px', fontWeight: '600' }}>Loading AI Dashboard Engine...</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Top Banner Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: '800', marginBottom: '4px' }}>Financial Overview</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Real-time balance, budgets, and predictive insights</p>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <Link to="/dashboard/incomes" className="btn btn-secondary btn-sm">
            <PlusCircle size={16} color="var(--accent-emerald)" /> Add Income
          </Link>
          <Link to="/dashboard/expenses" className="btn btn-primary btn-sm">
            <PlusCircle size={16} /> Add Expense
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
        <StatCard
          title="Total Income"
          amount={totalIncome}
          icon={TrendingUp}
          color="var(--accent-emerald)"
          trend="up"
          trendValue="+12.4%"
          subtitle="Total recorded revenue"
        />
        <StatCard
          title="Total Expenses"
          amount={totalExpense}
          icon={TrendingDown}
          color="var(--accent-rose)"
          trend="down"
          trendValue="-3.1%"
          subtitle="Total recorded spending"
        />
        <StatCard
          title="Net Balance"
          amount={netBalance}
          icon={Wallet}
          color="var(--accent-primary)"
          trend={netBalance >= 0 ? 'up' : 'down'}
          trendValue={netBalance >= 0 ? 'Positive' : 'Deficit'}
          subtitle="Available surplus"
        />
        <StatCard
          title="Monthly Budget Limit"
          amount={totalBudget}
          icon={Target}
          color="var(--accent-amber)"
          trend="neutral"
          trendValue={`${budgetSummary?.percentage_used || 0}% used`}
          subtitle="Cap across categories"
        />
      </div>

      {/* AI Insights Highlight Card */}
      {aiData && <AIInsightCard data={aiData.insights} />}

      {/* Analytics Chart & Recent Transactions Split */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '24px' }}>
        {/* Cash Flow Chart */}
        <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700' }}>Income vs Expense Comparison</h3>
            <Link to="/dashboard/reports" style={{ fontSize: '0.82rem', color: 'var(--accent-primary)', fontWeight: '600', textDecoration: 'none' }}>
              Full Analytics →
            </Link>
          </div>
          <div style={{ height: '300px', position: 'relative' }}>
            <Bar data={barChartData} options={barChartOptions} />
          </div>
        </div>

        {/* Recent Transactions List */}
        <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700' }}>Recent Transactions</h3>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Latest 6 entries</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {recentTransactions.length === 0 ? (
              <div style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                No recent transactions found.
              </div>
            ) : (
              recentTransactions.map((item) => (
                <div key={`${item.type}-${item.id}`} style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 14px',
                  borderRadius: '12px',
                  background: 'var(--bg-glass)',
                  border: '1px solid var(--glass-border)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '10px',
                      background: item.type === 'income' ? 'rgba(16,185,129,0.15)' : 'rgba(244,63,94,0.15)',
                      color: item.type === 'income' ? 'var(--accent-emerald)' : 'var(--accent-rose)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      {item.type === 'income' ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
                    </div>
                    <div>
                      <div style={{ fontSize: '0.9rem', fontWeight: '700', color: 'var(--text-primary)' }}>{item.title}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <span>{item.category_name || 'General'}</span>
                        <span>•</span>
                        <span>{item.date}</span>
                      </div>
                    </div>
                  </div>

                  <div style={{
                    fontSize: '1rem',
                    fontWeight: '800',
                    color: item.type === 'income' ? 'var(--accent-emerald)' : 'var(--accent-rose)'
                  }}>
                    {item.type === 'income' ? '+' : '-'}${item.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
