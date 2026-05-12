'use client';
import { useState, useEffect } from 'react';
import { toast } from '@/components/Toast';

const STATUS_ALL = ['all', 'active', 'pending', 'sold', 'rejected', 'archived'];

export default function AdminListingsPage() {
  const [listings, setListings] = useState([]);
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/admin/listings?status=${status}`).then(r => r.json()).then(data => {
      setListings(Array.isArray(data) ? data : []);
      setLoading(false);
    });
  }, [status]);

  async function deleteListing(id) {
    if (!confirm('Delete this listing permanently?')) return;
    await fetch(`/api/admin/listings/${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'delete' }),
    });
    setListings(prev => prev.filter(l => l.id !== id));
    toast('Listing deleted', 'success');
  }

  const filtered = search
    ? listings.filter(l => l.title.toLowerCase().includes(search.toLowerCase()) || l.seller_name?.toLowerCase().includes(search.toLowerCase()))
    : listings;

  const statusBadge = { active: 'badge-active', pending: 'badge-pending', sold: 'badge-sold', rejected: 'badge-rejected', archived: 'badge-archived' };

  return (
    <div>
      <h1 style={{ marginBottom: '0.5rem' }}>📋 All Listings</h1>

      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', margin: '1.5rem 0', alignItems: 'center' }}>
        <input className="form-input" placeholder="🔍 Search title or seller…" value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth: 260 }} />
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          {STATUS_ALL.map(s => (
            <button key={s} className={`category-chip ${status === s ? 'active' : ''}`} onClick={() => setStatus(s)}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {loading ? <p style={{ color: 'var(--text-muted)' }}>Loading…</p> : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Listing</th>
                <th>Seller</th>
                <th>Price</th>
                <th>Category</th>
                <th>Status</th>
                <th>Posted</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No listings found</td></tr>
              ) : filtered.map(l => (
                <tr key={l.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      {l.images?.[0] ? <img src={l.images[0]} alt="" style={{ width: 44, height: 44, objectFit: 'cover', borderRadius: 6 }} /> : <div style={{ width: 44, height: 44, background: 'var(--surface)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>📦</div>}
                      <span style={{ fontWeight: 500, maxWidth: 180, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{l.title}</span>
                    </div>
                  </td>
                  <td style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>{l.seller_name}<br/><span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>{l.seller_email}</span></td>
                  <td style={{ fontWeight: 600, color: 'var(--primary)' }}>₹{Number(l.price).toLocaleString()}</td>
                  <td style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>{l.category_name || '—'}</td>
                  <td><span className={`badge ${statusBadge[l.status] || ''}`}>{l.status}</span></td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.82rem', whiteSpace: 'nowrap' }}>{new Date(l.created_at).toLocaleDateString('en-IN')}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <a href={`/listing/${l.id}`} target="_blank" className="btn btn-ghost btn-sm">👁️</a>
                      <button className="btn btn-danger btn-sm" onClick={() => deleteListing(l.id)}>🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
