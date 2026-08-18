import { NextRequest, NextResponse } from 'next/server';
import { validateApiKey, unauthorizedResponse } from '@/lib/api-auth';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { backups } from '@/lib/schema';
import { eq, desc } from 'drizzle-orm';

export async function GET(req: NextRequest) {
  // Accept both API key (desktop) and session (web UI)
  const apiAuth = await validateApiKey(req);
  const session = apiAuth ? null : await getSession();
  const shopId = apiAuth?.shopId ?? session?.shopId;
  if (!shopId) return unauthorizedResponse();

  const rows = await db.select({
    id: backups.id,
    filename: backups.filename,
    sizeBytes: backups.sizeBytes,
    uploadedAt: backups.uploadedAt,
    type: backups.type,
    name: backups.name,
  })
    .from(backups)
    .where(eq(backups.shopId, shopId))
    .orderBy(desc(backups.uploadedAt))
    .limit(50);

  return NextResponse.json(rows);
}
