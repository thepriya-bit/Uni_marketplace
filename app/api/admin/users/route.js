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
  const users = db.prepare('SELECT id, name, email, role, status, created_at FROM users ORDER BY created_at DESC').all();
  return NextResponse.json(users);
}

export async function POST(req) {
  const session = await checkAdmin();
  if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { userId, action } = await req.json();
  const db = getDb();

  if (action === 'ban') {
    db.prepare(`UPDATE users SET status='banned' WHERE id=?`).run(userId);
  } else if (action === 'suspend') {
    db.prepare(`UPDATE users SET status='suspended' WHERE id=?`).run(userId);
  } else if (action === 'activate') {
    db.prepare(`UPDATE users SET status='active' WHERE id=?`).run(userId);
  }

  return NextResponse.json({ success: true });
}
