'use client';
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { toast } from '@/components/Toast';

const STATUS_COLORS = {
  active: 'badge-active', pending: 'badge-pending', sold: 'badge-sold',
  rejected: 'badge-rejected', archived: 'badge-archived',
};

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (status === 'unauthenticated') { router.push('/login'); return; }
    if (!session) return;
    setLoading(true);
    const params = new URLSearchParams({ sellerId: session.user.id, status: 'all' });
    fetch(`/api/listings?${params}`).then(r => r.json()).then(data => {
      setListings(Array.isArray(data) ? data : []);
      setLoading(false);
    });
  }, [session, status]);

  async function markSold(id) {
    await fetch(`/api/listings/${id}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'sold' }),
    });
    setListings(prev => prev.map(l => l.id === id ? { ...l, status: 'sold' } : l));
    toast('Marked as sold!', 'success');
  }

  async function deleteListing(id) {
    if (!confirm('Delete this listing?')) return;
    await fetch(`/api/listings/${id}`, { method: 'DELETE' });
    setListings(prev => prev.filter(l => l.id !== id));
    toast('Listing deleted', 'success');
  }

  const filtered = filter === 'all' ? listings : listings.filter(l => l.status === filter);
  const counts = listings.reduce((acc, l) => { acc[l.status] = (acc[l.status] || 0) + 1; return acc; }, {});

  if (status === 'loading' || loading) return (
    <div className="container mt-4"><p style={{ color: 'var(--text-muted)' }}>Loading…</p></div>
  );

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1>📦 My Listings</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.4rem' }}>Manage everything you're selling</p>
        </div>
        <a href="/post" className="btn btn-primary">✨ New Listing</a>
      </div>

      {/* Summary chips */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        {['all', 'active', 'pending', 'sold', 'rejected', 'archived'].map(s => (
          <button
            key={s}
            className={`category-chip ${filter === s ? 'active' : ''}`}
            onClick={() => setFilter(s)}
          >
            {s.charAt(0).toUpperCase() + s.slice(1)}
            {s !== 'all' && counts[s] ? ` (${counts[s]})` : ''}
            {s === 'all' ? ` (${listings.length})` : ''}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📭</div>
          <h3>{filter === 'all' ? "You haven't posted anything yet" : `No ${filter} listings`}</h3>
          {filter === 'all' && <a href="/post" className="btn btn-primary mt-2">Post your first listing</a>}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {filtered.map(l => (
            <div key={l.id} className="card" style={{ padding: '1.25rem', display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
              {l.images?.[0] ? (
                <img src={l.images[0]} alt="" style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 'var(--radius-sm)', flexShrink: 0 }} />
              ) : (
                <div style={{
                  width: 80, height: 80, borderRadius: 'var(--radius-sm)', background: 'var(--surface)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', flexShrink: 0
                }}>📦</div>
              )}

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '0.25rem' }}>
                  <span style={{ fontWeight: 600, fontSize: '1rem' }}>{l.title}</span>
                  <span className={`badge ${STATUS_COLORS[l.status] || ''}`}>{l.status}</span>
                </div>
                <div style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '1.1rem' }}>₹{Number(l.price).toLocaleString()}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.25rem' }}>
                  Posted {new Date(l.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  {l.status === 'pending' && ' · Awaiting admin approval'}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0, flexWrap: 'wrap' }}>
                <a href={`/listing/${l.id}`} className="btn btn-ghost btn-sm">👁️ View</a>
                <a href={`/post?edit=${l.id}`} className="btn btn-secondary btn-sm">✏️ Edit</a>
                {l.status === 'active' && (
                  <button className="btn btn-ghost btn-sm" onClick={() => markSold(l.id)}>✅ Sold</button>
                )}
                <button className="btn btn-danger btn-sm" onClick={() => deleteListing(l.id)}>🗑️</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
