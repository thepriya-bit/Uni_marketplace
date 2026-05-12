import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(req, { params }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { reason } = await req.json();
  if (!reason) return NextResponse.json({ error: 'Reason required' }, { status: 400 });

  const db = getDb();
  const existing = db.prepare('SELECT id FROM reports WHERE listing_id=? AND reporter_id=?').get(params.id, session.user.id);
  if (existing) return NextResponse.json({ error: 'Already reported' }, { status: 409 });

  db.prepare('INSERT INTO reports (listing_id, reporter_id, reason) VALUES (?,?,?)').run(params.id, session.user.id, reason);
  return NextResponse.json({ success: true });
}
