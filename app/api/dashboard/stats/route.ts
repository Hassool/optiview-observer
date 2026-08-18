import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { obInvoices, obInvoicePayments, obClients, obExpenses, obInventory, shops } from '@/lib/schema';
import { eq, and, gte, lte, sql, sum, count } from 'drizzle-orm';

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Non authentifié.' }, { status: 401 });
  const shopId = session.shopId;

  const today = new Date().toISOString().slice(0, 10);
  const monthStart = today.slice(0, 7) + '-01';
  const lastMonthStart = new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1).toISOString().slice(0, 10);
  const lastMonthEnd = new Date(new Date().getFullYear(), new Date().getMonth(), 0).toISOString().slice(0, 10);

  try {
    const [
      todayInvoices,
      monthRevenue,
      lastMonthRevenue,
      totalClients,
      pendingInvoices,
      totalOutstanding,
      monthExpenses,
      lowStockItems,
      lastBackup,
      recentPayments,
    ] = await Promise.all([
      // Today's invoices count
      db.select({ count: count() }).from(obInvoices)
        .where(and(eq(obInvoices.shopId, shopId), gte(obInvoices.dateCreated, today))),
      // This month revenue (payments received)
      db.select({ total: sum(obInvoicePayments.amount) }).from(obInvoicePayments)
        .where(and(eq(obInvoicePayments.shopId, shopId), gte(obInvoicePayments.datePaid, monthStart))),
      // Last month revenue
      db.select({ total: sum(obInvoicePayments.amount) }).from(obInvoicePayments)
        .where(and(
          eq(obInvoicePayments.shopId, shopId),
          gte(obInvoicePayments.datePaid, lastMonthStart),
          lte(obInvoicePayments.datePaid, lastMonthEnd)
        )),
      // Total active clients
      db.select({ count: count() }).from(obClients)
        .where(and(eq(obClients.shopId, shopId), eq(obClients.isArchived, false))),
      // Pending deliveries (En cours)
      db.select({ count: count() }).from(obInvoices)
        .where(and(eq(obInvoices.shopId, shopId), eq(obInvoices.deliveryStatus, 'En cours'))),
      // Total outstanding balances
      db.select({ total: sum(obInvoices.remainingBalance) }).from(obInvoices)
        .where(and(eq(obInvoices.shopId, shopId), gte(obInvoices.remainingBalance, 0.01))),
      // Month expenses
      db.select({ total: sum(obExpenses.amount) }).from(obExpenses)
        .where(and(eq(obExpenses.shopId, shopId), gte(obExpenses.date, monthStart))),
      // Low stock items (≤ 2)
      db.select({ count: count() }).from(obInventory)
        .where(and(eq(obInventory.shopId, shopId), eq(obInventory.isArchived, false), gte(sql`2`, obInventory.stockCount))),
      // Last backup date
      db.select({ lastBackupAt: shops.lastBackupAt }).from(shops).where(eq(shops.id, shopId)).limit(1),
      // Recent payments (last 7 days) by method
      db.select({ method: obInvoicePayments.method, total: sum(obInvoicePayments.amount) })
        .from(obInvoicePayments)
        .where(and(eq(obInvoicePayments.shopId, shopId), gte(obInvoicePayments.datePaid, new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10))))
        .groupBy(obInvoicePayments.method),
    ]);

    return NextResponse.json({
      todayOrders: todayInvoices[0]?.count ?? 0,
      monthRevenue: Number(monthRevenue[0]?.total ?? 0),
      lastMonthRevenue: Number(lastMonthRevenue[0]?.total ?? 0),
      totalClients: totalClients[0]?.count ?? 0,
      pendingDeliveries: pendingInvoices[0]?.count ?? 0,
      totalOutstanding: Number(totalOutstanding[0]?.total ?? 0),
      monthExpenses: Number(monthExpenses[0]?.total ?? 0),
      lowStockItems: lowStockItems[0]?.count ?? 0,
      lastBackupAt: lastBackup[0]?.lastBackupAt ?? null,
      paymentMethods: recentPayments,
    });
  } catch (error: any) {
    console.error('Error fetching dashboard stats:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
