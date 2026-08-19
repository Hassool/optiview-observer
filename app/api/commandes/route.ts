import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { obInvoices, obInvoiceItems, obInvoicePayments } from '@/lib/schema';
import { eq, and, gte, lte, desc, sql } from 'drizzle-orm';

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Non authentifié.' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status');
  const from = searchParams.get('from');
  const to = searchParams.get('to');
  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'));
  const limit = 25;
  const offset = (page - 1) * limit;

  const conditions = [eq(obInvoices.shopId, session.shopId)];
  if (status) conditions.push(eq(obInvoices.deliveryStatus, status));
  if (from) conditions.push(gte(obInvoices.dateCreated, from));
  if (to) conditions.push(lte(obInvoices.dateCreated, to));

  const where = and(...conditions);

  const [totalRes] = await db.select({ count: sql<number>`count(*)` }).from(obInvoices).where(where);
  const total = Number(totalRes.count);
  const totalPages = Math.ceil(total / limit);

  const rows = await db.select().from(obInvoices)
    .where(where)
    .orderBy(desc(obInvoices.dateCreated))
    .limit(limit)
    .offset(offset);

  return NextResponse.json({ invoices: rows, page, limit, totalPages });
}
