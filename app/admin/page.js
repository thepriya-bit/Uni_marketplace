'use client';
import { useState, useEffect } from 'react';

export default function AdminStatsPage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetch('/api/admin/stats').then(r => r.json()).then(setStats);
  }, []);

  if (!stats) return <div style={{ color: 'var(--text-muted)' }}>Loading stats…</div>;

  const statCards = [
    { icon: '👥', label: 'Total Students', value: stats.totalUsers, color: 'var(--primary)' },
    { icon: '📋', label: 'Total Listings', value: stats.totalListings, color: 'var(--info)' },
    { icon: '✅', label: 'Active', value: stats.activeListings, color: 'var(--success)' },
    { icon: '⏳', label: 'Pending Review', value: stats.pendingListings, color: 'var(--warning)' },
    { icon: '🏷️', label: 'Sold', value: stats.soldListings, color: 'var(--text-dim)' },
    { icon: '🚩', label: 'Open Reports', value: stats.openReports, color: 'var(--danger)' },
  ];

  return (
    <div>
      <h1 style={{ marginBottom: '2rem' }}>📊 Dashboard Overview</h1>

      <div className="stats-grid" style={{ marginBottom: '2.5rem' }}>
        {statCards.map(s => (
          <div key={s.label} className="stat-card">
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <h2 style={{ marginBottom: '1rem' }}>Listings by Category</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxWidth: 480 }}>
        {stats.byCategory.map(c => {
          const pct = stats.activeListings > 0 ? Math.round((c.count / stats.activeListings) * 100) : 0;
          return (
            <div key={c.name} className="card" style={{ padding: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 500 }}>
                <span>{c.name}</span>
                <span style={{ color: 'var(--primary)' }}>{c.count} active</span>
              </div>
              <div style={{ background: 'var(--surface)', borderRadius: '99px', height: 6 }}>
                <div style={{ background: 'var(--primary)', borderRadius: '99px', height: '100%', width: `${pct}%`, transition: 'width 0.5s ease' }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
