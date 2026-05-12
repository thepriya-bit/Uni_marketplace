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
  const db = getDb();
  const categories = db.prepare('SELECT * FROM categories ORDER BY name').all();
  return NextResponse.json(categories);
}

export async function POST(req) {
  const session = await checkAdmin();
  if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { name, id } = await req.json();
  if (!name) return NextResponse.json({ error: 'Name required' }, { status: 400 });

  const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
  const db = getDb();

  if (id) {
    db.prepare('UPDATE categories SET name=?, slug=? WHERE id=?').run(name, slug, id);
  } else {
    db.prepare('INSERT INTO categories (name, slug) VALUES (?,?)').run(name, slug);
  }
  return NextResponse.json({ success: true });
}

export async function DELETE(req) {
  const session = await checkAdmin();
  if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { id } = await req.json();
  const db = getDb();
  db.prepare('DELETE FROM categories WHERE id=?').run(id);
  return NextResponse.json({ success: true });
}
