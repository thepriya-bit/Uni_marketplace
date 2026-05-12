'use client';
import { useState, useEffect, Suspense } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import ImageUploader from '@/components/ImageUploader';
import { toast } from '@/components/Toast';

function PostForm() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get('edit');

  const [form, setForm] = useState({
    title: '', description: '', price: '', category_id: '',
    contact_whatsapp: '', contact_email: '', images: [],
  });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/admin/categories').then(r => r.json()).then(setCategories);
    if (editId) {
      fetch(`/api/listings/${editId}`).then(r => r.json()).then(data => {
        setForm({
          title: data.title || '',
          description: data.description || '',
          price: data.price || '',
          category_id: data.category_id || '',
          contact_whatsapp: data.contact_whatsapp || '',
          contact_email: data.contact_email || '',
          images: data.images || [],
        });
      });
    } else if (session?.user?.email) {
      setForm(f => ({ ...f, contact_email: session.user.email }));
    }
  }, [editId, session]);

  if (status === 'loading') return <div className="container mt-4 empty-state"><p>Loading…</p></div>;
  if (!session) {
    router.push('/login');
    return null;
  }

  function set(key, val) { setForm(f => ({ ...f, [key]: val })); }

  async function submit(e) {
    e.preventDefault();
    if (!form.title || !form.description || !form.price || !form.contact_email) {
      toast('Please fill all required fields', 'error'); return;
    }
    setLoading(true);
    const url = editId ? `/api/listings/${editId}` : '/api/listings';
    const method = editId ? 'PUT' : 'POST';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, price: parseFloat(form.price) }),
    });
    const data = await res.json();
    setLoading(false);
    if (res.ok) {
      toast(editId ? 'Listing updated! Pending review.' : 'Listing posted! Pending admin approval.', 'success');
      router.push('/dashboard');
    } else {
      toast(data.error || 'Something went wrong', 'error');
    }
  }

  return (
    <div className="container" style={{ maxWidth: 680, paddingTop: '2rem', paddingBottom: '4rem' }}>
      <div className="page-header">
        <h1>{editId ? '✏️ Edit Listing' : '✨ Post a Listing'}</h1>
        <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
          {editId ? 'Update your listing details. It will go back to pending review.' : 'Fill in the details below. Your listing will go live after admin approval.'}
        </p>
      </div>

      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <h3>📝 Basic Info</h3>

          <div className="form-group">
            <label className="form-label">Title *</label>
            <input className="form-input" placeholder="e.g. Handmade ceramic mug" value={form.title} onChange={e => set('title', e.target.value)} required />
          </div>

          <div className="form-group">
            <label className="form-label">Description *</label>
            <textarea className="form-input" placeholder="Describe your item — condition, size, what's included…" value={form.description} onChange={e => set('description', e.target.value)} rows={4} required />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Price (₹) *</label>
              <input className="form-input" type="number" min="0" step="0.01" placeholder="0.00" value={form.price} onChange={e => set('price', e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-input" value={form.category_id} onChange={e => set('category_id', e.target.value)}>
                <option value="">Select category…</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <h3>📷 Photos</h3>
          <ImageUploader value={form.images} onChange={v => set('images', v)} maxImages={4} />
        </div>

        <div className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <h3>📱 Contact Info</h3>
          <div className="form-group">
            <label className="form-label">Email *</label>
            <input className="form-input" type="email" value={form.contact_email} onChange={e => set('contact_email', e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">WhatsApp Number (optional)</label>
            <input className="form-input" type="tel" placeholder="+91 98765 43210" value={form.contact_whatsapp} onChange={e => set('contact_whatsapp', e.target.value)} />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1rem' }}>
          <button type="submit" className="btn btn-primary btn-lg" style={{ flex: 1 }} disabled={loading}>
            {loading ? '⏳ Posting…' : (editId ? '✅ Update Listing' : '🚀 Post Listing')}
          </button>
          <button type="button" className="btn btn-ghost btn-lg" onClick={() => router.back()}>Cancel</button>
        </div>
      </form>
    </div>
  );
}

export default function PostPage() {
  return <Suspense><PostForm /></Suspense>;
}
