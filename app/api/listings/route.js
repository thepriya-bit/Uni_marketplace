import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

// Auto-archive listings past expiry
function archiveExpired(db) {
  db.prepare(`UPDATE listings SET status = 'archived' WHERE status = 'active' AND expires_at < datetime('now')`).run();
}

export async function GET(req) {
  try {
    const db = getDb();
    archiveExpired(db);

    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const sort = searchParams.get('sort') || 'newest';
    const status = searchParams.get('status') || 'active';
    const sellerId = searchParams.get('sellerId') || '';

    let query = `
      SELECT l.*, c.name as category_name, c.slug as category_slug,
             u.name as seller_name, u.email as seller_email
      FROM listings l
      LEFT JOIN categories c ON l.category_id = c.id
      LEFT JOIN users u ON l.seller_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (status === 'active') {
      query += ` AND (l.status = 'active' OR l.status = 'sold')`;
    } else if (status !== 'all') {
      query += ` AND l.status = ?`;
      params.push(status);
    }

    if (search) {
      query += ` AND (l.title LIKE ? OR l.description LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`);
    }

    if (category) {
      query += ` AND c.slug = ?`;
      params.push(category);
    }

    if (sellerId) {
      query += ` AND l.seller_id = ?`;
      params.push(sellerId);
    }

    if (sort === 'price_asc') query += ' ORDER BY l.price ASC';
    else if (sort === 'price_desc') query += ' ORDER BY l.price DESC';
    else query += ' ORDER BY l.created_at DESC';

    const listings = db.prepare(query).all(...params);
    return NextResponse.json(listings.map(l => ({ ...l, images: JSON.parse(l.images || '[]') })));
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { title, description, price, category_id, contact_whatsapp, contact_email, images } = await req.json();

    if (!title || !description || !price || !contact_email)
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });

    const db = getDb();
    const result = db.prepare(`
      INSERT INTO listings (seller_id, title, description, price, category_id, contact_whatsapp, contact_email, images)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(session.user.id, title, description, price, category_id || null, contact_whatsapp || null, contact_email, JSON.stringify(images || []));

    return NextResponse.json({ id: result.lastInsertRowid });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
