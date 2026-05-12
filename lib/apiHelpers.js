import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function requireAuth(req) {
  const session = await getServerSession(authOptions);
  if (!session) return { error: 'Unauthorized', status: 401 };
  return { session };
}

export async function requireAdmin(req) {
  const session = await getServerSession(authOptions);
  if (!session) return { error: 'Unauthorized', status: 401 };
  if (session.user.role !== 'admin') return { error: 'Forbidden', status: 403 };
  return { session };
}
