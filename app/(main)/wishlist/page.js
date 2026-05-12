'use client';
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import ListingCard from '@/components/ListingCard';

export default function WishlistPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') { router.push('/login'); return; }
    if (!session) return;
    fetch('/api/wishlist').then(r => r.json()).then(data => {
      setListings(Array.isArray(data) ? data : []);
      setLoading(false);
    });
  }, [session, status]);

  function handleUnsave(id) {
    setListings(prev => prev.filter(l => l.id !== id));
  }

  if (loading) return <div className="container mt-4 empty-state"><p>Loading…</p></div>;

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
      <div className="page-header">
        <h1>❤️ Wishlist</h1>
        <p style={{ color: 'var(--text-muted)', marginTop: '0.4rem' }}>
          {listings.length} saved listing{listings.length !== 1 ? 's' : ''}
        </p>
      </div>

      {listings.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🤍</div>
          <h3>Your wishlist is empty</h3>
          <p>Tap the heart icon on any listing to save it here</p>
          <a href="/" className="btn btn-primary mt-3">Browse Listings</a>
        </div>
      ) : (
        <div className="listings-grid animate-fade">
          {listings.map(l => (
            <ListingCard key={l.id} listing={{ ...l, isSaved: true }} onWishlistToggle={(id, saved) => { if (!saved) handleUnsave(id); }} />
          ))}
        </div>
      )}
    </div>
  );
}
