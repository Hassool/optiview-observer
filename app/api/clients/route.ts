import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { obClients } from '@/lib/schema';
import { eq, and, ilike, or, desc, asc, sql } from 'drizzle-orm';

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Non authentifié.' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const search = searchParams.get('search') ?? '';
  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'));
  const limit = 25;
  const offset = (page - 1) * limit;

  const where = search
    ? and(
        eq(obClients.shopId, session.shopId),
        eq(obClients.isArchived, false),
        or(
          ilike(obClients.fullName, `%${search}%`),
          ilike(obClients.phone, `%${search}%`),
        )
      )
    : and(eq(obClients.shopId, session.shopId), eq(obClients.isArchived, false));

  const [totalRes] = await db.select({ count: sql<number>`count(*)` }).from(obClients).where(where);
  const total = Number(totalRes.count);
  const totalPages = Math.ceil(total / limit);

  const rows = await db.select().from(obClients)
    .where(where)
    .orderBy(asc(obClients.fullName))
    .limit(limit)
    .offset(offset);

  return NextResponse.json({ clients: rows, page, limit, totalPages });
}
