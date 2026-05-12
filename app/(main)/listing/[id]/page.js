'use client';
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useParams, useRouter } from 'next/navigation';
import ReportModal from '@/components/ReportModal';
import { toast } from '@/components/Toast';

export default function ListingDetailPage() {
  const { id } = useParams();
  const { data: session } = useSession();
  const router = useRouter();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [photoIdx, setPhotoIdx] = useState(0);
  const [showContact, setShowContact] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch(`/api/listings/${id}`).then(r => r.json()).then(data => {
      setListing(data);
      setLoading(false);
    });
    if (session) {
      fetch(`/api/listings/${id}/wishlist`).then(r => r.json()).then(d => setSaved(d.saved));
    }
  }, [id, session]);

  async function toggleSave() {
    if (!session) { toast('Login to save listings', 'error'); return; }
    const res = await fetch(`/api/listings/${id}/wishlist`, { method: 'POST' });
    const d = await res.json();
    setSaved(d.saved);
    toast(d.saved ? 'Saved to wishlist ❤️' : 'Removed from wishlist', 'success');
  }

  async function markSold() {
    if (!confirm('Mark this listing as sold?')) return;
    await fetch(`/api/listings/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'sold' }),
    });
    toast('Marked as sold!', 'success');
    router.refresh();
    setListing(prev => ({ ...prev, status: 'sold' }));
  }

  async function deleteListing() {
    if (!confirm('Delete this listing? This cannot be undone.')) return;
    await fetch(`/api/listings/${id}`, { method: 'DELETE' });
    toast('Listing deleted', 'success');
    router.push('/dashboard');
  }

  if (loading) return (
    <div className="container mt-4">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        <div className="skeleton" style={{ aspectRatio: '4/3', borderRadius: 'var(--radius-lg)' }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {[80, 40, 60, 100, 100].map((w, i) => (
            <div key={i} className="skeleton" style={{ height: i === 0 ? 32 : 16, width: `${w}%`, borderRadius: 4 }} />
          ))}
        </div>
      </div>
    </div>
  );

  if (!listing || listing.error) return (
    <div className="container mt-4 empty-state">
      <div className="empty-state-icon">🔍</div>
      <h3>Listing not found</h3>
      <a href="/" className="btn btn-primary mt-2">Back to Explore</a>
    </div>
  );

  const isOwner = session?.user?.id === String(listing.seller_id);
  const isAdmin = session?.user?.role === 'admin';
  const images = listing.images || [];
  const categoryEmoji = { handmade: '🎨', thrifted: '👗', food: '🍱', misc: '📦' }[listing.category_slug] || '📦';

  return (
    <div className="container mt-4 animate-fade" style={{ paddingBottom: '4rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.1fr) minmax(0,1fr)', gap: '2.5rem' }}>
        {/* Left: Photos */}
        <div>
          <div className="photo-carousel">
            {images.length > 0 ? (
              <>
                <img src={images[photoIdx]} alt={listing.title} />
                {images.length > 1 && (
                  <>
                    <button className="carousel-btn carousel-prev" onClick={() => setPhotoIdx(i => (i - 1 + images.length) % images.length)}>‹</button>
                    <button className="carousel-btn carousel-next" onClick={() => setPhotoIdx(i => (i + 1) % images.length)}>›</button>
                    <div className="carousel-dots">
                      {images.map((_, i) => (
                        <button key={i} className={`carousel-dot ${i === photoIdx ? 'active' : ''}`} onClick={() => setPhotoIdx(i)} />
                      ))}
                    </div>
                  </>
                )}
              </>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', fontSize: '5rem' }}>
                {categoryEmoji}
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', overflowX: 'auto' }}>
              {images.map((img, i) => (
                <img
                  key={i} src={img} alt=""
                  onClick={() => setPhotoIdx(i)}
                  style={{
                    width: 64, height: 64, objectFit: 'cover', borderRadius: 8, cursor: 'pointer',
                    border: i === photoIdx ? '2px solid var(--primary)' : '2px solid transparent',
                    opacity: i === photoIdx ? 1 : 0.6, transition: 'all 0.2s',
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Right: Info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
              {listing.category_name && <span className="badge badge-category">{categoryEmoji} {listing.category_name}</span>}
              <span className={`badge badge-${listing.status}`}>{listing.status}</span>
            </div>
            <h1 style={{ fontSize: 'clamp(1.3rem,3vw,2rem)', marginBottom: '0.5rem' }}>{listing.title}</h1>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary)' }}>
              ₹{Number(listing.price).toLocaleString()}
            </div>
          </div>

          <div className="card" style={{ padding: '1rem' }}>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Description</p>
            <p style={{ lineHeight: 1.7, color: 'var(--text-dim)', whiteSpace: 'pre-wrap' }}>{listing.description}</p>
          </div>

          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <span>👤 {listing.seller_name}</span>
            <span>📅 {new Date(listing.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
            <span>⏳ Expires {new Date(listing.expires_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {listing.status === 'active' && (
              <>
                {!showContact ? (
                  <button
                    className="btn btn-primary btn-lg"
                    onClick={() => { if (!session) { toast('Login to view contact', 'error'); } else setShowContact(true); }}
                  >📱 Show Contact Info</button>
                ) : (
                  <div className="card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <p style={{ fontWeight: 600, marginBottom: '0.25rem' }}>Contact Seller</p>
                    {listing.contact_whatsapp && (
                      <a
                        href={`https://wa.me/${listing.contact_whatsapp.replace(/\D/g, '')}`}
                        target="_blank" rel="noopener noreferrer"
                        className="btn btn-success"
                      >💬 WhatsApp: {listing.contact_whatsapp}</a>
                    )}
                    <a href={`mailto:${listing.contact_email}`} className="btn btn-secondary">
                      ✉️ {listing.contact_email}
                    </a>
                  </div>
                )}
              </>
            )}

            {listing.status === 'sold' && (
              <div style={{
                background: 'rgba(148,163,184,0.1)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '1rem', textAlign: 'center',
                color: 'var(--text-muted)', fontWeight: 600,
              }}>🏷️ This item has been sold</div>
            )}

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className={`btn btn-ghost ${saved ? '' : ''}`} style={{ flex: 1 }} onClick={toggleSave}>
                {saved ? '❤️ Saved' : '🤍 Save'}
              </button>
              {session && !isOwner && listing.status === 'active' && (
                <button className="btn btn-ghost" onClick={() => setShowReport(true)} style={{ color: 'var(--danger)' }}>
                  🚩 Report
                </button>
              )}
            </div>

            {(isOwner || isAdmin) && (
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <a href={`/post?edit=${id}`} className="btn btn-secondary btn-sm">✏️ Edit</a>
                {listing.status === 'active' && (
                  <button className="btn btn-ghost btn-sm" onClick={markSold}>✅ Mark Sold</button>
                )}
                <button className="btn btn-danger btn-sm" onClick={deleteListing}>🗑️ Delete</button>
              </div>
            )}
          </div>
        </div>
      </div>

      {showReport && <ReportModal listingId={id} onClose={() => setShowReport(false)} />}
    </div>
  );
}
