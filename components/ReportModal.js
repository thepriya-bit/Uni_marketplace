'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ReportModal({ listingId, onClose }) {
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (!reason.trim()) return;
    setLoading(true);
    const res = await fetch(`/api/listings/${listingId}/report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason }),
    });
    setLoading(false);
    if (res.ok) setDone(true);
    else {
      const d = await res.json();
      alert(d.error || 'Failed to submit report');
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">🚩 Report Listing</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        {done ? (
          <div className="text-center" style={{ padding: '1rem 0' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>✅</div>
            <h3 style={{ marginBottom: '0.5rem' }}>Report submitted</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Our admin team will review it shortly.
            </p>
            <button className="btn btn-primary mt-3" onClick={onClose}>Close</button>
          </div>
        ) : (
          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Why are you reporting this listing?</label>
              <select
                className="form-input"
                value={reason}
                onChange={e => setReason(e.target.value)}
                required
              >
                <option value="">Select a reason…</option>
                <option value="Spam or misleading">Spam or misleading</option>
                <option value="Inappropriate content">Inappropriate content</option>
                <option value="Wrong price / scam">Wrong price / scam</option>
                <option value="Already sold">Already sold</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <button type="submit" className="btn btn-danger w-full" disabled={loading}>
              {loading ? 'Submitting…' : 'Submit Report'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
