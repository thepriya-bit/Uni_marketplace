'use client';
import { useState, useEffect } from 'react';
import ListingCard from '@/components/ListingCard';

const SORT_OPTIONS = [
  { value: 'newest', label: '🕐 Newest' },
  { value: 'price_asc', label: '💰 Price ↑' },
  { value: 'price_desc', label: '💰 Price ↓' },
];

export default function HomePage() {
  const [listings, setListings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('newest');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/categories').then(r => r.json()).then(setCategories);
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ search, category, sort, status: 'active' });
    fetch(`/api/listings?${params}`)
      .then(r => r.json())
      .then(data => { setListings(Array.isArray(data) ? data : []); setLoading(false); });
  }, [search, category, sort]);

  return (
    <div>
      {/* Hero */}
      <div className="hero">
        <div className="container">
          <h1>Campus <span className="gradient-text">Marketplace</span></h1>
          <p className="hero-subtitle">
            Buy and sell within your university. Handmade goods, thrifted finds, homemade food, and more — all from fellow students.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href="/post" className="btn btn-primary btn-lg">✨ List Something</a>
            <a href="#listings" className="btn btn-ghost btn-lg">Browse Listings</a>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="container" id="listings">
        <div className="filter-bar mb-3">
          <div className="filter-search">
            <span className="filter-search-icon">🔍</span>
            <input
              type="text"
              className="form-input"
              placeholder="Search listings…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              className={`category-chip ${category === '' ? 'active' : ''}`}
              onClick={() => setCategory('')}
            >All</button>
            {categories.map(c => (
              <button
                key={c.id}
                className={`category-chip ${category === c.slug ? 'active' : ''}`}
                onClick={() => setCategory(category === c.slug ? '' : c.slug)}
              >{c.name}</button>
            ))}
          </div>

          <select
            className="form-input"
            style={{ width: 'auto', minWidth: 140 }}
            value={sort}
            onChange={e => setSort(e.target.value)}
          >
            {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>

        {/* Results */}
        {loading ? (
          <div className="listings-grid">
            {Array(8).fill(0).map((_, i) => (
              <div key={i} style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
                <div className="skeleton" style={{ height: 200 }} />
                <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <div className="skeleton" style={{ height: 16, borderRadius: 4 }} />
                  <div className="skeleton" style={{ height: 20, width: '40%', borderRadius: 4 }} />
                </div>
              </div>
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🛍️</div>
            <h3>No listings found</h3>
            <p>Try a different search or category</p>
          </div>
        ) : (
          <>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1rem' }}>
              {listings.length} listing{listings.length !== 1 ? 's' : ''}
            </p>
            <div className="listings-grid animate-fade">
              {listings.map(l => <ListingCard key={l.id} listing={l} />)}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
