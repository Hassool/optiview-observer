import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { obInventory } from '@/lib/schema';
import { eq, and, ilike, or, asc, lte, sql } from 'drizzle-orm';

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Non authentifié.' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const search = searchParams.get('search') ?? '';
  const category = searchParams.get('category');
  const lowStock = searchParams.get('lowStock') === 'true';
  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'));
  const limit = 30;
  const offset = (page - 1) * limit;

  const conditions = [eq(obInventory.shopId, session.shopId), eq(obInventory.isArchived, false)];
  if (search) conditions.push(or(ilike(obInventory.name, `%${search}%`), ilike(obInventory.category, `%${search}%`))!);
  if (category) conditions.push(eq(obInventory.category, category));
  if (lowStock) conditions.push(lte(obInventory.stockCount, 2));

  const where = and(...conditions);

  const [totalRes] = await db.select({ count: sql<number>`count(*)` }).from(obInventory).where(where);
  const total = Number(totalRes.count);
  const totalPages = Math.ceil(total / limit);

  const rows = await db.select().from(obInventory)
    .where(where)
    .orderBy(asc(obInventory.name))
    .limit(limit)
    .offset(offset);

  return NextResponse.json({ items: rows, page, limit, totalPages });
}
