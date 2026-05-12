import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(req, { params }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const db = getDb();
  const item = db.prepare('SELECT id FROM wishlist WHERE user_id=? AND listing_id=?').get(session.user.id, params.id);
  return NextResponse.json({ saved: !!item });
}

export async function POST(req, { params }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const db = getDb();
  const existing = db.prepare('SELECT id FROM wishlist WHERE user_id=? AND listing_id=?').get(session.user.id, params.id);
  if (existing) {
    db.prepare('DELETE FROM wishlist WHERE user_id=? AND listing_id=?').run(session.user.id, params.id);
    return NextResponse.json({ saved: false });
  } else {
    db.prepare('INSERT INTO wishlist (user_id, listing_id) VALUES (?,?)').run(session.user.id, params.id);
    return NextResponse.json({ saved: true });
  }
}
