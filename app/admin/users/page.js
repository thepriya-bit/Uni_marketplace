'use client';
import { useState, useEffect } from 'react';
import { toast } from '@/components/Toast';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/api/admin/users').then(r => r.json()).then(data => {
      setUsers(Array.isArray(data) ? data : []);
      setLoading(false);
    });
  }, []);

  async function userAction(userId, action) {
    await fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, action }),
    });
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, status: action === 'activate' ? 'active' : action === 'ban' ? 'banned' : 'suspended' } : u));
    toast(`User ${action}d`, 'success');
  }

  const filtered = search
    ? users.filter(u => u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()))
    : users;

  const statusBadge = { active: 'badge-active', banned: 'badge-banned', suspended: 'badge-suspended' };

  return (
    <div>
      <h1 style={{ marginBottom: '0.5rem' }}>👥 Users</h1>
      <input className="form-input" placeholder="🔍 Search name or email…" value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth: 300, margin: '1.5rem 0' }} />

      {loading ? <p style={{ color: 'var(--text-muted)' }}>Loading…</p> : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No users found</td></tr>
              ) : filtered.map(u => (
                <tr key={u.id}>
                  <td style={{ fontWeight: 500 }}>{u.name}</td>
                  <td style={{ color: 'var(--text-dim)', fontSize: '0.875rem' }}>{u.email}</td>
                  <td>
                    <span className={`badge ${u.role === 'admin' ? 'badge-category' : 'badge-active'}`}>{u.role}</span>
                  </td>
                  <td><span className={`badge ${statusBadge[u.status] || ''}`}>{u.status}</span></td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{new Date(u.created_at).toLocaleDateString('en-IN')}</td>
                  <td>
                    {u.role !== 'admin' && (
                      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                        {u.status !== 'active' && <button className="btn btn-success btn-sm" onClick={() => userAction(u.id, 'activate')}>Activate</button>}
                        {u.status !== 'suspended' && <button className="btn btn-ghost btn-sm" style={{ color: 'var(--warning)' }} onClick={() => userAction(u.id, 'suspend')}>Suspend</button>}
                        {u.status !== 'banned' && <button className="btn btn-danger btn-sm" onClick={() => userAction(u.id, 'ban')}>Ban</button>}
                      </div>
                    )}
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
