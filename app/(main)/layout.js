import Navbar from '@/components/Navbar';
import { ToastContainer } from '@/components/Toast';

export default function MainLayout({ children }) {
  return (
    <>
      <Navbar />
      <main>{children}</main>
      <ToastContainer />
      <footer style={{
        borderTop: '1px solid var(--border)',
        marginTop: '4rem',
        padding: '2rem 1.5rem',
        textAlign: 'center',
        color: 'var(--text-muted)',
        fontSize: '0.85rem',
      }}>
        <p>🎓 <strong style={{ color: 'var(--text-dim)' }}>UniMarket</strong> — Campus-only peer-to-peer marketplace</p>
        <p style={{ marginTop: '0.4rem' }}>All transactions are in-campus · No payments processed on this platform</p>
      </footer>
    </>
  );
}
