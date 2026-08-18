import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { shops } from '@/lib/schema';
import { eq } from 'drizzle-orm';
import { validateApiKey, unauthorizedResponse } from '@/lib/api-auth';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export async function OPTIONS(req: NextRequest) {
  return NextResponse.json({}, { headers: corsHeaders });
}

export async function GET(req: NextRequest) {
  const auth = await validateApiKey(req);
  if (!auth) {
    const res = unauthorizedResponse();
    Object.entries(corsHeaders).forEach(([k, v]) => res.headers.set(k, v));
    return res;
  }

  const [shop] = await db.select({ autoDeleteManualBackups: shops.autoDeleteManualBackups }).from(shops).where(eq(shops.id, auth.shopId)).limit(1);
  return NextResponse.json({ autoDeleteManualBackups: shop?.autoDeleteManualBackups ?? false }, { headers: corsHeaders });
}

export async function POST(req: NextRequest) {
  const auth = await validateApiKey(req);
  if (!auth) {
    const res = unauthorizedResponse();
    Object.entries(corsHeaders).forEach(([k, v]) => res.headers.set(k, v));
    return res;
  }

  try {
    const body = await req.json();
    const { autoDeleteManualBackups } = body;

    await db.update(shops)
      .set({ autoDeleteManualBackups: !!autoDeleteManualBackups })
      .where(eq(shops.id, auth.shopId));

    return NextResponse.json({ success: true, autoDeleteManualBackups: !!autoDeleteManualBackups }, { headers: corsHeaders });
  } catch (err) {
    console.error('[settings]', err);
    return NextResponse.json({ error: 'Erreur lors de la mise à jour' }, { status: 500, headers: corsHeaders });
  }
}
