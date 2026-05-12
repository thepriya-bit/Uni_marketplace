'use client';
import { useState, useEffect } from 'react';
import { toast } from '@/components/Toast';

export default function AdminPendingPage() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/listings?status=pending').then(r => r.json()).then(data => {
      setListings(Array.isArray(data) ? data : []);
      setLoading(false);
    });
  }, []);

  async function action(id, act) {
    await fetch(`/api/admin/listings/${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: act }),
    });
    setListings(prev => prev.filter(l => l.id !== id));
    toast(act === 'approve' ? '✅ Listing approved!' : '❌ Listing rejected', act === 'approve' ? 'success' : 'error');
  }

  return (
    <div>
      <h1 style={{ marginBottom: '0.5rem' }}>⏳ Pending Approval</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>{listings.length} listing{listings.length !== 1 ? 's' : ''} awaiting review</p>

      {loading ? <p style={{ color: 'var(--text-muted)' }}>Loading…</p> :
        listings.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🎉</div>
            <h3>All clear!</h3>
            <p>No listings are waiting for approval</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {listings.map(l => (
              <div key={l.id} className="card" style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                  {l.images?.[0] && (
                    <img src={l.images[0]} alt="" style={{ width: 120, height: 90, objectFit: 'cover', borderRadius: 'var(--radius-sm)', flexShrink: 0 }} />
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h3 style={{ marginBottom: '0.3rem' }}>{l.title}</h3>
                    <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.85rem', color: 'var(--text-muted)', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                      <span>👤 {l.seller_name} ({l.seller_email})</span>
                      <span>💰 ₹{Number(l.price).toLocaleString()}</span>
                      {l.category_name && <span>🏷️ {l.category_name}</span>}
                      <span>📅 {new Date(l.created_at).toLocaleDateString('en-IN')}</span>
                    </div>
                    <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem', lineHeight: 1.5, marginBottom: '1rem', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {l.description}
                    </p>
                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                      <button className="btn btn-success" onClick={() => action(l.id, 'approve')}>✅ Approve</button>
                      <button className="btn btn-danger" onClick={() => action(l.id, 'reject')}>❌ Reject</button>
                      <a href={`/listing/${l.id}`} target="_blank" className="btn btn-ghost btn-sm">👁️ Preview</a>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      }
    </div>
  );
}
