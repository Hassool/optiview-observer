import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { shops } from '@/lib/schema';
import { eq } from 'drizzle-orm';

export async function validateApiKey(req: NextRequest): Promise<{ shopId: number; shopName: string } | null> {
  const authHeader = req.headers.get('Authorization');
  if (!authHeader?.startsWith('Bearer ')) return null;
  const key = authHeader.slice(7).trim();
  if (!key) return null;

  const [shop] = await db.select({ id: shops.id, name: shops.name })
    .from(shops)
    .where(eq(shops.apiKey, key))
    .limit(1);

  if (!shop) return null;
  return { shopId: shop.id, shopName: shop.name };
}

export function unauthorizedResponse(message = 'Unauthorized') {
  return NextResponse.json({ error: message }, { status: 401 });
}
