import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

async function checkAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== 'admin') return null;
  return session;
}

// GET /api/admin/listings — all listings
export async function GET(req) {
  const session = await checkAdmin();
  if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const db = getDb();
  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status') || 'all';

  let query = `
    SELECT l.*, c.name as category_name, u.name as seller_name, u.email as seller_email
    FROM listings l
    LEFT JOIN categories c ON l.category_id = c.id
    LEFT JOIN users u ON l.seller_id = u.id
    WHERE 1=1
  `;
  const params = [];
  if (status !== 'all') { query += ' AND l.status = ?'; params.push(status); }
  query += ' ORDER BY l.created_at DESC';

  const listings = db.prepare(query).all(...params);
  return NextResponse.json(listings.map(l => ({ ...l, images: JSON.parse(l.images || '[]') })));
}
