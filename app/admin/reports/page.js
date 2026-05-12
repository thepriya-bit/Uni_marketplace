'use client';
import { useState, useEffect } from 'react';
import { toast } from '@/components/Toast';

export default function AdminReportsPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('open');

  useEffect(() => {
    fetch('/api/admin/reports').then(r => r.json()).then(data => {
      setReports(Array.isArray(data) ? data : []);
      setLoading(false);
    });
  }, []);

  async function resolve(reportId) {
    await fetch('/api/admin/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reportId, action: 'resolve' }),
    });
    setReports(prev => prev.map(r => r.id === reportId ? { ...r, status: 'resolved' } : r));
    toast('Report resolved', 'success');
  }

  const filtered = reports.filter(r => filter === 'all' || r.status === filter);

  return (
    <div>
      <h1 style={{ marginBottom: '0.5rem' }}>🚩 Reports Inbox</h1>

      <div style={{ display: 'flex', gap: '0.5rem', margin: '1.5rem 0' }}>
        {['open', 'resolved', 'all'].map(f => (
          <button key={f} className={`category-chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
            {f.charAt(0).toUpperCase() + f.slice(1)} {f !== 'all' ? `(${reports.filter(r => r.status === f).length})` : ''}
          </button>
        ))}
      </div>

      {loading ? <p style={{ color: 'var(--text-muted)' }}>Loading…</p> :
        filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🎉</div>
            <h3>No {filter} reports</h3>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {filtered.map(r => (
              <div key={r.id} className="card" style={{ padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span className={`badge ${r.status === 'open' ? 'badge-rejected' : 'badge-active'}`}>{r.status}</span>
                    <span style={{ fontWeight: 600 }}>"{r.listing_title}"</span>
                  </div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    <span>🚩 Reason: <strong style={{ color: 'var(--text-dim)' }}>{r.reason}</strong></span>
                    <span>👤 By: {r.reporter_name} ({r.reporter_email})</span>
                    <span>📅 {new Date(r.created_at).toLocaleDateString('en-IN')}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                  <a href={`/listing/${r.listing_id}`} target="_blank" className="btn btn-ghost btn-sm">👁️ View Listing</a>
                  {r.status === 'open' && (
                    <button className="btn btn-success btn-sm" onClick={() => resolve(r.id)}>✅ Resolve</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      }
    </div>
  );
}
