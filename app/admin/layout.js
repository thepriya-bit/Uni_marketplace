'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { ToastContainer } from '@/components/Toast';

const NAV = [
  { href: '/admin', label: 'Stats', icon: '📊' },
  { href: '/admin/pending', label: 'Pending Approval', icon: '⏳' },
  { href: '/admin/listings', label: 'All Listings', icon: '📋' },
  { href: '/admin/users', label: 'Users', icon: '👥' },
  { href: '/admin/reports', label: 'Reports', icon: '🚩' },
  { href: '/admin/categories', label: 'Categories', icon: '🏷️' },
];

export default function AdminLayout({ children }) {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (status === 'loading') return;
    if (!session || session.user.role !== 'admin') router.push('/');
  }, [session, status]);

  if (status === 'loading' || !session || session.user.role !== 'admin') return null;

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-logo">⚙️ Admin Panel</div>
        <nav>
          {NAV.map(n => (
            <Link
              key={n.href}
              href={n.href}
              className={`admin-nav-item ${pathname === n.href ? 'active' : ''}`}
            >
              <span>{n.icon}</span> {n.label}
            </Link>
          ))}
          <div style={{ borderTop: '1px solid var(--border)', margin: '1rem 0' }} />
          <Link href="/" className="admin-nav-item">← Back to Site</Link>
        </nav>
      </aside>

      <main className="admin-content">
        {children}
        <ToastContainer />
      </main>
    </div>
  );
}
