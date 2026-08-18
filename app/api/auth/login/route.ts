import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { db } from '@/lib/db';
import { shops } from '@/lib/schema';
import { eq } from 'drizzle-orm';
import { createSession, setSessionCookie } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) {
      return NextResponse.json({ error: 'Email et mot de passe requis.' }, { status: 400 });
    }

    const [shop] = await db.select().from(shops).where(eq(shops.email, email.toLowerCase())).limit(1);
    if (!shop) {
      return NextResponse.json({ error: 'Identifiants incorrects.' }, { status: 401 });
    }

    const valid = await bcrypt.compare(password, shop.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: 'Identifiants incorrects.' }, { status: 401 });
    }

    const token = await createSession({ shopId: shop.id, email: shop.email, shopName: shop.name });
    await setSessionCookie(token);

    return NextResponse.json({ success: true, shopName: shop.name });
  } catch (err) {
    console.error('[login]', err);
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 500 });
  }
}
