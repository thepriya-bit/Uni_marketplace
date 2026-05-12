import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(req) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const db = getDb();
  const listings = db.prepare(`
    SELECT l.*, c.name as category_name, u.name as seller_name
    FROM wishlist w
    JOIN listings l ON w.listing_id = l.id
    LEFT JOIN categories c ON l.category_id = c.id
    LEFT JOIN users u ON l.seller_id = u.id
    WHERE w.user_id = ?
    ORDER BY w.created_at DESC
  `).all(session.user.id);

  return NextResponse.json(listings.map(l => ({ ...l, images: JSON.parse(l.images || '[]') })));
}
