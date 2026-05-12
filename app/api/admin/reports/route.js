import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

async function checkAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== 'admin') return null;
  return session;
}

export async function GET(req) {
  const session = await checkAdmin();
  if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const db = getDb();
  const reports = db.prepare(`
    SELECT r.*, l.title as listing_title, u.name as reporter_name, u.email as reporter_email
    FROM reports r
    JOIN listings l ON r.listing_id = l.id
    JOIN users u ON r.reporter_id = u.id
    ORDER BY r.created_at DESC
  `).all();
  return NextResponse.json(reports);
}

export async function POST(req) {
  const session = await checkAdmin();
  if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { reportId, action } = await req.json();
  const db = getDb();

  if (action === 'resolve') {
    db.prepare(`UPDATE reports SET status='resolved' WHERE id=?`).run(reportId);
  }
  return NextResponse.json({ success: true });
}
