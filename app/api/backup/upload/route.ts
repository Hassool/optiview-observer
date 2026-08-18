import { NextRequest, NextResponse } from 'next/server';
import { validateApiKey, unauthorizedResponse } from '@/lib/api-auth';
import { uploadToR2, deleteFromR2 } from '@/lib/r2';
import { db } from '@/lib/db';
import { backups, shops, obClients, obPrescriptions, obInvoices, obInvoiceItems, obInvoicePayments, obInventory, obInventoryBatches, obProviders, obExpenses, obAppointments, obAppointmentItems } from '@/lib/schema';
import { eq } from 'drizzle-orm';

export const maxDuration = 60; // seconds

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export async function OPTIONS(req: NextRequest) {
  return NextResponse.json({}, { headers: corsHeaders });
}

export async function POST(req: NextRequest) {
  const auth = await validateApiKey(req);
  if (!auth) {
    const res = unauthorizedResponse();
    Object.entries(corsHeaders).forEach(([k, v]) => res.headers.set(k, v));
    return res;
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const dataRaw = formData.get('data') as string | null;
    const type = (formData.get('type') as string) || 'automatic';
    const name = formData.get('name') as string | null;
    const overwrite = formData.get('overwrite') === 'true';

    if (!file) return NextResponse.json({ error: 'Fichier manquant.' }, { status: 400, headers: corsHeaders });
    if (!dataRaw) return NextResponse.json({ error: 'Données manquantes.' }, { status: 400, headers: corsHeaders });

    const parsedPayload = JSON.parse(dataRaw);
    const businessData = parsedPayload.data || parsedPayload;

    // Check limits based on type
    const existingBackups = await db.select().from(backups)
      .where(eq(backups.shopId, auth.shopId))
      .orderBy(backups.uploadedAt);
      
    const typeBackups = existingBackups.filter(b => b.type === type);

    if (type === 'automatic' && typeBackups.length >= 2) {
      // Keep only 1, so the new one makes it 2
      const toDeleteCount = typeBackups.length - 1;
      for (let i = 0; i < toDeleteCount; i++) {
        const b = typeBackups[i];
        try { await deleteFromR2(b.r2Key); } catch (e) { console.error('Failed to delete old auto backup from R2', e); }
        await db.delete(backups).where(eq(backups.id, b.id));
      }
    } else if (type === 'manual' && typeBackups.length >= 2) {
      // For manual, check the shop settings
      const [shop] = await db.select({ autoDelete: shops.autoDeleteManualBackups }).from(shops).where(eq(shops.id, auth.shopId)).limit(1);
      const autoDelete = shop?.autoDelete ?? false;

      if (!autoDelete && !overwrite) {
        return NextResponse.json({ error: 'LIMIT_REACHED', message: 'You already have 2 manual backups. Please delete the oldest one to proceed.' }, { status: 409, headers: corsHeaders });
      }

      // Delete the oldest manual backups to make room for 1
      const toDeleteCount = typeBackups.length - 1;
      for (let i = 0; i < toDeleteCount; i++) {
        const b = typeBackups[i];
        try { await deleteFromR2(b.r2Key); } catch (e) { console.error('Failed to delete old manual backup from R2', e); }
        await db.delete(backups).where(eq(backups.id, b.id));
      }
    }

    // 1. Upload file to R2
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `${timestamp}-${type}.optibackup`;
    const r2Key = `backups/${auth.shopId}/${filename}`;
    const fileBuffer = Buffer.from(await file.arrayBuffer());
    await uploadToR2(r2Key, fileBuffer, 'application/octet-stream');

    // 2. Record backup metadata
    const [backup] = await db.insert(backups).values({
      shopId: auth.shopId,
      r2Key,
      filename,
      sizeBytes: fileBuffer.length,
      type,
      name: type === 'manual' ? name : null,
    }).returning({ id: backups.id });

    // 3. Update shop last backup timestamp
    await db.update(shops).set({ lastBackupAt: new Date() }).where(eq(shops.id, auth.shopId));

    // 4. Upsert all business data
    await upsertTableData(auth.shopId, businessData);

    return NextResponse.json({ success: true, backupId: backup.id, filename, type }, { headers: corsHeaders });
  } catch (err) {
    console.error('[backup/upload]', err);
    return NextResponse.json({ error: 'Erreur lors de la sauvegarde.' }, { status: 500, headers: corsHeaders });
  }
}

async function upsertTableData(shopId: number, data: Record<string, unknown[]>) {
  const sid = shopId;

  if (data.clients?.length) {
    for (const r of data.clients as any[]) {
      await db.insert(obClients).values({
        shopId: sid, desktopId: r.id, fullName: r.full_name, phone: r.phone,
        societe: r.societe, hasChifaCard: !!r.has_chifa_card, isArchived: !!r.is_archived,
        recallMessage: r.recall_message, reminderDate: r.reminder_date,
      }).onConflictDoUpdate({
        target: [obClients.shopId, obClients.desktopId],
        set: { fullName: r.full_name, phone: r.phone, societe: r.societe, hasChifaCard: !!r.has_chifa_card, isArchived: !!r.is_archived, recallMessage: r.recall_message, reminderDate: r.reminder_date },
      });
    }
  }

  if (data.prescriptions?.length) {
    for (const r of data.prescriptions as any[]) {
      await db.insert(obPrescriptions).values({
        shopId: sid, desktopId: r.id, clientDesktopId: r.client_id, date: r.date,
        visionType: r.vision_type, odSphere: r.od_sphere, odCylinder: r.od_cylinder,
        odAxis: r.od_axis, odAddition: r.od_addition, ogSphere: r.og_sphere,
        ogCylinder: r.og_cylinder, ogAxis: r.og_axis, ogAddition: r.og_addition,
        pupillaryDistance: r.pupillary_distance, lensOptions: r.lens_options,
        lensTint: r.lens_tint, isContactLens: !!r.is_contact_lens, lensBrand: r.lens_brand,
      }).onConflictDoUpdate({
        target: [obPrescriptions.shopId, obPrescriptions.desktopId],
        set: { visionType: r.vision_type, odSphere: r.od_sphere, ogSphere: r.og_sphere, pupillaryDistance: r.pupillary_distance },
      });
    }
  }

  if (data.invoices?.length) {
    for (const r of data.invoices as any[]) {
      await db.insert(obInvoices).values({
        shopId: sid, desktopId: r.id, orderNumber: r.order_number, clientDesktopId: r.client_id,
        totalAmount: r.total_amount, discount: r.discount, depositPaid: r.deposit_paid,
        remainingBalance: r.remaining_balance, deliveryStatus: r.delivery_status,
        purchaseCost: r.purchase_cost, dateCreated: r.date_created, notes: r.notes, createdBy: r.created_by,
      }).onConflictDoUpdate({
        target: [obInvoices.shopId, obInvoices.desktopId],
        set: { totalAmount: r.total_amount, discount: r.discount, depositPaid: r.deposit_paid, remainingBalance: r.remaining_balance, deliveryStatus: r.delivery_status, notes: r.notes },
      });
    }
  }

  if (data.invoice_items?.length) {
    for (const r of data.invoice_items as any[]) {
      await db.insert(obInvoiceItems).values({
        shopId: sid, desktopId: r.id, invoiceDesktopId: r.invoice_id, itemName: r.item_name,
        category: r.category, quantity: r.quantity, unitPrice: r.unit_price,
        purchasePrice: r.purchase_price, isOffert: !!r.is_offert,
      }).onConflictDoUpdate({
        target: [obInvoiceItems.shopId, obInvoiceItems.desktopId],
        set: { itemName: r.item_name, quantity: r.quantity, unitPrice: r.unit_price },
      });
    }
  }

  if (data.invoice_payments?.length) {
    for (const r of data.invoice_payments as any[]) {
      await db.insert(obInvoicePayments).values({
        shopId: sid, desktopId: r.id, invoiceDesktopId: r.invoice_id,
        amount: r.amount, datePaid: r.date_paid, method: r.method, notes: r.notes,
      }).onConflictDoUpdate({
        target: [obInvoicePayments.shopId, obInvoicePayments.desktopId],
        set: { amount: r.amount, method: r.method, datePaid: r.date_paid },
      });
    }
  }

  if (data.inventory?.length) {
    for (const r of data.inventory as any[]) {
      await db.insert(obInventory).values({
        shopId: sid, desktopId: r.id, itemType: r.item_type, name: r.name,
        category: r.category, subCategory: r.sub_category, defaultPrice: r.default_price,
        purchasePrice: r.purchase_price, stockCount: r.stock_count, isArchived: !!r.is_archived,
      }).onConflictDoUpdate({
        target: [obInventory.shopId, obInventory.desktopId],
        set: { stockCount: r.stock_count, defaultPrice: r.default_price, purchasePrice: r.purchase_price, isArchived: !!r.is_archived },
      });
    }
  }

  if (data.inventory_batches?.length) {
    for (const r of data.inventory_batches as any[]) {
      await db.insert(obInventoryBatches).values({
        shopId: sid, desktopId: r.id, inventoryDesktopId: r.inventory_id,
        purchasePrice: r.purchase_price, salePrice: r.sale_price, stockCount: r.stock_count,
      }).onConflictDoUpdate({
        target: [obInventoryBatches.shopId, obInventoryBatches.desktopId],
        set: { stockCount: r.stock_count, salePrice: r.sale_price },
      });
    }
  }

  if (data.providers?.length) {
    for (const r of data.providers as any[]) {
      await db.insert(obProviders).values({
        shopId: sid, desktopId: r.id, name: r.name, phone: r.phone,
        email: r.email, address: r.address, isDeleted: !!r.is_deleted,
      }).onConflictDoUpdate({
        target: [obProviders.shopId, obProviders.desktopId],
        set: { name: r.name, phone: r.phone, email: r.email, address: r.address },
      });
    }
  }

  if (data.expenses?.length) {
    for (const r of data.expenses as any[]) {
      await db.insert(obExpenses).values({
        shopId: sid, desktopId: r.id, date: r.date, category: r.category,
        amount: r.amount, method: r.method, notes: r.notes,
      }).onConflictDoUpdate({
        target: [obExpenses.shopId, obExpenses.desktopId],
        set: { amount: r.amount, category: r.category, method: r.method },
      });
    }
  }

  if (data.appointments?.length) {
    for (const r of data.appointments as any[]) {
      await db.insert(obAppointments).values({
        shopId: sid, desktopId: r.id, type: r.type, appointmentDate: r.appointment_date,
        title: r.title, clientDesktopId: r.client_id, providerDesktopId: r.provider_id,
        status: r.status, notes: r.notes, createdAt: r.created_at,
      }).onConflictDoUpdate({
        target: [obAppointments.shopId, obAppointments.desktopId],
        set: { status: r.status, notes: r.notes, appointmentDate: r.appointment_date },
      });
    }
  }

  if (data.appointment_items?.length) {
    for (const r of data.appointment_items as any[]) {
      await db.insert(obAppointmentItems).values({
        shopId: sid, desktopId: r.id, appointmentDesktopId: r.appointment_id,
        itemName: r.item_name, category: r.category, quantity: r.quantity,
        receivedQuantity: r.received_quantity, purchasePrice: r.purchase_price, salePrice: r.sale_price,
      }).onConflictDoUpdate({
        target: [obAppointmentItems.shopId, obAppointmentItems.desktopId],
        set: { receivedQuantity: r.received_quantity, quantity: r.quantity },
      });
    }
  }
}
