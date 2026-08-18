import React, { useState, useEffect, useRef } from 'react';
import { apiRequest, getAuthToken } from '../utils/api';
import { PieChart, BarChart3, LineChart, Download, FileSpreadsheet, FileText, Calendar, Filter } from 'lucide-react';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Doughnut, Bar, Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, Title, Tooltip, Legend, Filler);

export const ReportsPage = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState('');
  const reportRef = useRef(null);

  useEffect(() => {
    fetchAnalytics();
  }, [selectedMonth]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      let query = '/reports/analytics';
      if (selectedMonth) query += `?month=${selectedMonth}`;
      const res = await apiRequest(query);
      if (res.success) {
        setAnalytics(res);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleExportExcel = () => {
    const token = getAuthToken();
    window.open(`/api/reports/export/excel?token=${token}`, '_blank');
  };

  const handleExportPDF = () => {
    window.print();
  };

  // Pie Chart Config
  const pieLabels = (analytics?.pie_chart || []).map(p => p.name);
  const pieDataValues = (analytics?.pie_chart || []).map(p => p.total);
  const pieColors = (analytics?.pie_chart || []).map(p => p.color || '#3B82F6');

  const pieChartData = {
    labels: pieLabels.length > 0 ? pieLabels : ['No Expenses'],
    datasets: [{
      data: pieDataValues.length > 0 ? pieDataValues : [1],
      backgroundColor: pieColors.length > 0 ? pieColors : ['#6B7280'],
      borderWidth: 2,
      borderColor: 'var(--bg-secondary)'
    }]
  };

  // Bar Chart Config
  const barChartData = {
    labels: analytics?.bar_chart?.labels || [],
    datasets: [
      {
        label: 'Incomes ($)',
        data: analytics?.bar_chart?.income || [],
        backgroundColor: 'rgba(16, 185, 129, 0.8)',
        borderRadius: 6
      },
      {
        label: 'Expenses ($)',
        data: analytics?.bar_chart?.expense || [],
        backgroundColor: 'rgba(244, 63, 94, 0.8)',
        borderRadius: 6
      }
    ]
  };

  // Line Chart Config (Daily Expense Trend)
  const lineLabels = (analytics?.line_chart || []).map(l => l.date);
  const lineValues = (analytics?.line_chart || []).map(l => l.total);

  const lineChartData = {
    labels: lineLabels,
    datasets: [{
      label: 'Daily Expense ($)',
      data: lineValues,
      borderColor: 'var(--accent-primary)',
      backgroundColor: 'rgba(99, 102, 241, 0.15)',
      fill: true,
      tension: 0.3
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top', labels: { color: 'var(--text-secondary)' } }
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: 'var(--text-muted)' } },
      y: { grid: { color: 'rgba(156,163,175,0.1)' }, ticks: { color: 'var(--text-muted)' } }
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }} ref={reportRef}>
      {/* Header & Export Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: '800', marginBottom: '4px' }}>Reports & Analytics</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Visual spending breakdown, cash flow trends, and export options</p>
        </div>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button onClick={handleExportExcel} className="btn btn-secondary btn-sm">
            <FileSpreadsheet size={16} color="var(--accent-emerald)" /> Export Excel (.xlsx)
          </button>
          <button onClick={handleExportPDF} className="btn btn-primary btn-sm">
            <FileText size={16} /> Print / Export PDF
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="glass-card" style={{ padding: '16px 20px', display: 'flex', gap: '16px', alignItems: 'center' }}>
        <Filter size={18} color="var(--accent-primary)" />
        <span style={{ fontWeight: '600', fontSize: '0.9rem' }}>Filter Report Month:</span>
        <input
          type="month"
          className="form-input"
          style={{ width: '200px' }}
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
        />
        {selectedMonth && (
          <button onClick={() => setSelectedMonth('')} className="btn btn-secondary btn-sm">Reset Filter</button>
        )}
      </div>

      {/* Charts Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '24px' }}>
        {/* Doughnut Category Breakdown */}
        <div className="glass-card" style={{ padding: '28px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: '700', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <PieChart size={20} color="var(--accent-cyan)" /> Spending by Category (Pie Chart)
          </h3>
          <div style={{ height: '320px', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Doughnut data={pieChartData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: 'var(--text-secondary)' } } } }} />
          </div>
        </div>

        {/* Bar Chart Comparison */}
        <div className="glass-card" style={{ padding: '28px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: '700', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <BarChart3 size={20} color="var(--accent-emerald)" /> Incomes vs Expenses Trend (Bar Chart)
          </h3>
          <div style={{ height: '320px', position: 'relative' }}>
            <Bar data={barChartData} options={chartOptions} />
          </div>
        </div>
      </div>

      {/* Line Chart Daily Expense Trend */}
      <div className="glass-card" style={{ padding: '28px' }}>
        <h3 style={{ fontSize: '1.15rem', fontWeight: '700', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <LineChart size={20} color="var(--accent-primary)" /> Daily Expense Velocity (Line Chart)
        </h3>
        <div style={{ height: '300px', position: 'relative' }}>
          <Line data={lineChartData} options={chartOptions} />
        </div>
      </div>
    </div>
  );
};
