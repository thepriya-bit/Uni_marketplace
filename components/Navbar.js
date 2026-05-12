'use client';
import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

export default function Navbar() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (href) => pathname === href;

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        {/* Logo */}
        <Link href="/" className="navbar-logo">🎓 UniMarket</Link>

        {/* Desktop links */}
        <div className="navbar-links" style={{ flex: 1, justifyContent: 'center' }}>
          <Link href="/" className={`navbar-link ${isActive('/') ? 'active' : ''}`}>
            <span>🏠</span> <span>Explore</span>
          </Link>
          {session && (
            <>
              <Link href="/dashboard" className={`navbar-link ${isActive('/dashboard') ? 'active' : ''}`}>
                <span>📦</span> <span>My Listings</span>
              </Link>
              <Link href="/post" className={`navbar-link ${isActive('/post') ? 'active' : ''}`}>
                <span>➕</span> <span>Sell</span>
              </Link>
              <Link href="/wishlist" className={`navbar-link ${isActive('/wishlist') ? 'active' : ''}`}>
                <span>❤️</span> <span>Wishlist</span>
              </Link>
              {session.user.role === 'admin' && (
                <Link href="/admin" className={`navbar-link ${pathname.startsWith('/admin') ? 'active' : ''}`}>
                  <span>⚙️</span> <span>Admin</span>
                </Link>
              )}
            </>
          )}
        </div>

        {/* Auth */}
        <div className="flex items-center gap-1">
          {session ? (
            <div className="flex items-center gap-2">
              <div style={{
                background: 'var(--primary-dim)',
                border: '1px solid var(--border-glow)',
                borderRadius: 'var(--radius-sm)',
                padding: '0.3rem 0.75rem',
                fontSize: '0.85rem',
                fontWeight: 500,
                color: 'var(--text-dim)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
              }}>
                👤 <span style={{ maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {session.user.name}
                </span>
              </div>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => signOut({ callbackUrl: '/login' })}
              >Sign out</button>
            </div>
          ) : (
            <div className="flex gap-1">
              <Link href="/login" className="btn btn-ghost btn-sm">Login</Link>
              <Link href="/register" className="btn btn-primary btn-sm">Join</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
