import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

async function checkAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== 'admin') return null;
  return session;
}

export async function POST(req, { params }) {
  const session = await checkAdmin();
  if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { action } = await req.json();
  const db = getDb();

  if (action === 'approve') {
    db.prepare(`UPDATE listings SET status='active', updated_at=CURRENT_TIMESTAMP WHERE id=?`).run(params.id);
  } else if (action === 'reject') {
    db.prepare(`UPDATE listings SET status='rejected', updated_at=CURRENT_TIMESTAMP WHERE id=?`).run(params.id);
  } else if (action === 'delete') {
    db.prepare(`DELETE FROM listings WHERE id=?`).run(params.id);
  }

  return NextResponse.json({ success: true });
}
