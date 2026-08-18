import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { obInvoicePayments, obExpenses, obInvoices, obClients } from '@/lib/schema';
import { eq, desc } from 'drizzle-orm';

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Non authentifié.' }, { status: 401 });
  const shopId = session.shopId;

  try {
    // Payments with invoice order_number + client name
    const payments = await db
      .select({
        id: obInvoicePayments.id,
        desktopId: obInvoicePayments.desktopId,
        invoiceDesktopId: obInvoicePayments.invoiceDesktopId,
        amount: obInvoicePayments.amount,
        datePaid: obInvoicePayments.datePaid,
        method: obInvoicePayments.method,
        notes: obInvoicePayments.notes,
        orderNumber: obInvoices.orderNumber,
        clientName: obClients.fullName,
        createdBy: obInvoices.createdBy,
      })
      .from(obInvoicePayments)
      .leftJoin(obInvoices, eq(obInvoices.desktopId, obInvoicePayments.invoiceDesktopId))
      .leftJoin(obClients, eq(obClients.desktopId, obInvoices.clientDesktopId))
      .where(eq(obInvoicePayments.shopId, shopId))
      .orderBy(desc(obInvoicePayments.datePaid))
      .limit(300);

    // Expenses
    const expenses = await db.select().from(obExpenses)
      .where(eq(obExpenses.shopId, shopId))
      .orderBy(desc(obExpenses.date))
      .limit(300);

    return NextResponse.json({ payments, expenses });
  } catch (err: any) {
    console.error('[finances]', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
