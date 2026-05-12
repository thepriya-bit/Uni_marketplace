import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(req) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const db = getDb();
  const totalUsers = db.prepare('SELECT COUNT(*) as count FROM users WHERE role != ?').get('admin').count;
  const totalListings = db.prepare('SELECT COUNT(*) as count FROM listings').get().count;
  const activeListings = db.prepare(`SELECT COUNT(*) as count FROM listings WHERE status='active'`).get().count;
  const pendingListings = db.prepare(`SELECT COUNT(*) as count FROM listings WHERE status='pending'`).get().count;
  const soldListings = db.prepare(`SELECT COUNT(*) as count FROM listings WHERE status='sold'`).get().count;
  const openReports = db.prepare(`SELECT COUNT(*) as count FROM reports WHERE status='open'`).get().count;
  const byCategory = db.prepare(`
    SELECT c.name, COUNT(l.id) as count
    FROM categories c
    LEFT JOIN listings l ON l.category_id = c.id AND l.status = 'active'
    GROUP BY c.id
  `).all();

  return NextResponse.json({ totalUsers, totalListings, activeListings, pendingListings, soldListings, openReports, byCategory });
}
