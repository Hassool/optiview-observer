import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { obAppointments, obClients } from '@/lib/schema';
import { eq, desc, and } from 'drizzle-orm';

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Non authentifié.' }, { status: 401 });

  try {
    const rows = await db.select({
      id: obAppointments.id,
      type: obAppointments.type,
      appointmentDate: obAppointments.appointmentDate,
      title: obAppointments.title,
      status: obAppointments.status,
      notes: obAppointments.notes,
      clientDesktopId: obAppointments.clientDesktopId,
      clientName: obClients.fullName,
      clientPhone: obClients.phone,
    })
      .from(obAppointments)
      .leftJoin(obClients, and(
        eq(obAppointments.shopId, obClients.shopId),
        eq(obAppointments.clientDesktopId, obClients.desktopId)
      ))
      .where(eq(obAppointments.shopId, session.shopId))
      .orderBy(desc(obAppointments.appointmentDate))
      .limit(200);

    return NextResponse.json({ appointments: rows });
  } catch (err: any) {
    console.error('[agenda]', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
