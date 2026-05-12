import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(req, { params }) {
  try {
    const db = getDb();
    const listing = db.prepare(`
      SELECT l.*, c.name as category_name, c.slug as category_slug,
             u.name as seller_name, u.email as seller_email
      FROM listings l
      LEFT JOIN categories c ON l.category_id = c.id
      LEFT JOIN users u ON l.seller_id = u.id
      WHERE l.id = ?
    `).get(params.id);

    if (!listing) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ ...listing, images: JSON.parse(listing.images || '[]') });
  } catch (e) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function PUT(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const db = getDb();
    const listing = db.prepare('SELECT * FROM listings WHERE id = ?').get(params.id);
    if (!listing) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const isOwner = String(listing.seller_id) === String(session.user.id);
    const isAdmin = session.user.role === 'admin';
    if (!isOwner && !isAdmin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json();

    // Mark as sold action
    if (body.action === 'sold') {
      db.prepare(`UPDATE listings SET status = 'sold', updated_at = CURRENT_TIMESTAMP WHERE id = ?`).run(params.id);
      return NextResponse.json({ success: true });
    }

    const { title, description, price, category_id, contact_whatsapp, contact_email, images } = body;
    // Re-enter pending on edit
    db.prepare(`
      UPDATE listings SET title=?, description=?, price=?, category_id=?, contact_whatsapp=?, contact_email=?,
      images=?, status='pending', updated_at=CURRENT_TIMESTAMP WHERE id=?
    `).run(title, description, price, category_id || null, contact_whatsapp || null, contact_email, JSON.stringify(images || []), params.id);

    return NextResponse.json({ success: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const db = getDb();
    const listing = db.prepare('SELECT * FROM listings WHERE id = ?').get(params.id);
    if (!listing) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const isOwner = String(listing.seller_id) === String(session.user.id);
    const isAdmin = session.user.role === 'admin';
    if (!isOwner && !isAdmin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    db.prepare('DELETE FROM listings WHERE id = ?').run(params.id);
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
