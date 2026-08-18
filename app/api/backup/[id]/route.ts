import { NextRequest, NextResponse } from 'next/server';
import { validateApiKey, unauthorizedResponse } from '@/lib/api-auth';
import { getSession } from '@/lib/auth';
import { getR2DownloadUrl, deleteFromR2 } from '@/lib/r2';
import { db } from '@/lib/db';
import { backups } from '@/lib/schema';
import { and, eq } from 'drizzle-orm';

async function getShopId(req: NextRequest): Promise<number | null> {
  const apiAuth = await validateApiKey(req);
  if (apiAuth) return apiAuth.shopId;
  const session = await getSession();
  return session?.shopId ?? null;
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const shopId = await getShopId(req);
  if (!shopId) return unauthorizedResponse();

  const { id } = await params;
  const [backup] = await db.select().from(backups)
    .where(and(eq(backups.id, parseInt(id)), eq(backups.shopId, shopId)))
    .limit(1);

  if (!backup) return NextResponse.json({ error: 'Sauvegarde introuvable.' }, { status: 404 });

  const url = await getR2DownloadUrl(backup.r2Key, 3600);
  return NextResponse.json({ downloadUrl: url, filename: backup.filename });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const shopId = await getShopId(req);
  if (!shopId) return unauthorizedResponse();

  const { id } = await params;
  const [backup] = await db.select().from(backups)
    .where(and(eq(backups.id, parseInt(id)), eq(backups.shopId, shopId)))
    .limit(1);

  if (!backup) return NextResponse.json({ error: 'Sauvegarde introuvable.' }, { status: 404 });

  await deleteFromR2(backup.r2Key);
  await db.delete(backups).where(eq(backups.id, backup.id));

  return NextResponse.json({ success: true });
}
