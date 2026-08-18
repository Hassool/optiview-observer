import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';
import { db } from '@/lib/db';
import { shops } from '@/lib/schema';
import { eq } from 'drizzle-orm';
import { createSession, setSessionCookie } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const { name, email, password } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Tous les champs sont requis.' }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json({ error: 'Le mot de passe doit contenir au moins 8 caractères.' }, { status: 400 });
    }

    const existing = await db.select({ id: shops.id }).from(shops).where(eq(shops.email, email.toLowerCase())).limit(1);
    if (existing.length > 0) {
      return NextResponse.json({ error: 'Un compte avec cet email existe déjà.' }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const apiKey = randomUUID().replace(/-/g, '');

    const [shop] = await db.insert(shops).values({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      apiKey,
    }).returning({ id: shops.id, name: shops.name, email: shops.email, apiKey: shops.apiKey });

    const token = await createSession({ shopId: shop.id, email: shop.email, shopName: shop.name });
    await setSessionCookie(token);

    return NextResponse.json({ success: true, apiKey: shop.apiKey }, { status: 201 });
  } catch (err) {
    console.error('[register]', err);
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 500 });
  }
}
