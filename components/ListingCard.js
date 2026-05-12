'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { toast } from './Toast';

export default function ListingCard({ listing, onWishlistToggle }) {
  const { data: session } = useSession();
  const [saved, setSaved] = useState(listing.isSaved || false);
  const [saving, setSaving] = useState(false);

  const imgSrc = listing.images?.[0];
  const categoryEmoji = {
    handmade: '🎨', thrifted: '👗', food: '🍱', misc: '📦',
  }[listing.category_slug] || '📦';

  async function toggleWishlist(e) {
    e.preventDefault();
    e.stopPropagation();
    if (!session) { toast('Login to save listings', 'error'); return; }
    setSaving(true);
    const res = await fetch(`/api/listings/${listing.id}/wishlist`, { method: 'POST' });
    const data = await res.json();
    setSaved(data.saved);
    toast(data.saved ? 'Saved to wishlist ❤️' : 'Removed from wishlist', 'success');
    if (onWishlistToggle) onWishlistToggle(listing.id, data.saved);
    setSaving(false);
  }

  return (
    <Link href={`/listing/${listing.id}`} style={{ textDecoration: 'none' }}>
      <div className="listing-card">
        <div style={{ position: 'relative' }}>
          {imgSrc ? (
            <img src={imgSrc} alt={listing.title} className="listing-card-image" />
          ) : (
            <div className="listing-card-image-placeholder">{categoryEmoji}</div>
          )}
          {listing.status === 'sold' && (
            <div className="listing-sold-overlay">
              <span style={{
                background: 'rgba(0,0,0,0.8)', color: '#fff',
                padding: '0.4rem 1rem', borderRadius: '99px',
                fontWeight: 700, fontSize: '0.9rem', letterSpacing: '0.05em'
              }}>SOLD</span>
            </div>
          )}
          {session && (
            <button
              className={`wishlist-btn ${saved ? 'saved' : ''}`}
              onClick={toggleWishlist}
              disabled={saving}
              style={{ position: 'absolute', top: '0.6rem', right: '0.6rem' }}
              title={saved ? 'Remove from wishlist' : 'Save to wishlist'}
            >
              {saved ? '❤️' : '🤍'}
            </button>
          )}
        </div>

        <div className="listing-card-body">
          <div className="listing-card-title" style={{
            display: '-webkit-box', WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical', overflow: 'hidden'
          }}>{listing.title}</div>

          <div className="listing-card-price">₹{Number(listing.price).toLocaleString()}</div>

          <div className="listing-card-meta">
            {listing.category_name && (
              <span className="badge badge-category">{categoryEmoji} {listing.category_name}</span>
            )}
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {new Date(listing.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
