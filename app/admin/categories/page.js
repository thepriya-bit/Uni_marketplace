'use client';
import { useState, useEffect } from 'react';
import { toast } from '@/components/Toast';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ id: null, name: '' });
  const [loading, setLoading] = useState(false);

  function load() {
    fetch('/api/admin/categories').then(r => r.json()).then(data => setCategories(Array.isArray(data) ? data : []));
  }

  useEffect(load, []);

  async function save(e) {
    e.preventDefault();
    if (!form.name.trim()) return;
    setLoading(true);
    await fetch('/api/admin/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: form.id, name: form.name }),
    });
    setForm({ id: null, name: '' });
    load();
    setLoading(false);
    toast(form.id ? 'Category renamed!' : 'Category added!', 'success');
  }

  async function deleteCategory(id) {
    if (!confirm('Delete this category? Listings in it will become uncategorized.')) return;
    await fetch('/api/admin/categories', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    load();
    toast('Category deleted', 'success');
  }

  return (
    <div>
      <h1 style={{ marginBottom: '2rem' }}>🏷️ Categories</h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '2rem', alignItems: 'start' }}>
        <div className="card" style={{ padding: '1.5rem', minWidth: 280 }}>
          <h3 style={{ marginBottom: '1rem' }}>{form.id ? '✏️ Rename Category' : '➕ Add Category'}</h3>
          <form onSubmit={save} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Category Name</label>
              <input className="form-input" placeholder="e.g. Electronics" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button type="submit" className="btn btn-primary" disabled={loading} style={{ flex: 1 }}>
                {loading ? '⏳' : form.id ? '✅ Rename' : '➕ Add'}
              </button>
              {form.id && <button type="button" className="btn btn-ghost" onClick={() => setForm({ id: null, name: '' })}>Cancel</button>}
            </div>
          </form>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Slug</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map(c => (
                <tr key={c.id}>
                  <td style={{ fontWeight: 500 }}>{c.name}</td>
                  <td><span style={{ fontFamily: 'monospace', background: 'var(--surface)', padding: '0.2rem 0.5rem', borderRadius: 4, fontSize: '0.85rem', color: 'var(--text-dim)' }}>{c.slug}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => setForm({ id: c.id, name: c.name })}>✏️ Rename</button>
                      <button className="btn btn-danger btn-sm" onClick={() => deleteCategory(c.id)}>🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
