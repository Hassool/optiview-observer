import { pgTable, serial, text, integer, real, boolean, timestamp, bigint, unique } from 'drizzle-orm/pg-core';

// ─── Auth & Config ────────────────────────────────────────────────────────────

export const shops = pgTable('shops', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  apiKey: text('api_key').notNull().unique(),
  deviceUuid: text('device_uuid'),
  createdAt: timestamp('created_at').defaultNow(),
  lastBackupAt: timestamp('last_backup_at'),
  autoDeleteManualBackups: boolean('auto_delete_manual_backups').default(false),
});

export const backups = pgTable('backups', {
  id: serial('id').primaryKey(),
  shopId: integer('shop_id').notNull().references(() => shops.id, { onDelete: 'cascade' }),
  r2Key: text('r2_key').notNull(),
  filename: text('filename').notNull(),
  sizeBytes: bigint('size_bytes', { mode: 'number' }).notNull(),
  uploadedAt: timestamp('uploaded_at').defaultNow(),
  type: text('type').notNull().default('automatic'),
  name: text('name'),
});

// ─── Mirrored Business Tables ─────────────────────────────────────────────────

export const obClients = pgTable('ob_clients', {
  id: serial('id').primaryKey(),
  shopId: integer('shop_id').notNull().references(() => shops.id, { onDelete: 'cascade' }),
  desktopId: integer('desktop_id').notNull(),
  fullName: text('full_name').notNull(),
  phone: text('phone'),
  societe: text('societe'),
  hasChifaCard: boolean('has_chifa_card').default(false),
  isArchived: boolean('is_archived').default(false),
  recallMessage: text('recall_message'),
  reminderDate: text('reminder_date'),
}, (t) => [
  unique().on(t.shopId, t.desktopId)
]);

export const obPrescriptions = pgTable('ob_prescriptions', {
  id: serial('id').primaryKey(),
  shopId: integer('shop_id').notNull().references(() => shops.id, { onDelete: 'cascade' }),
  desktopId: integer('desktop_id').notNull(),
  clientDesktopId: integer('client_desktop_id').notNull(),
  date: text('date').notNull(),
  visionType: text('vision_type'),
  odSphere: real('od_sphere'), odCylinder: real('od_cylinder'), odAxis: real('od_axis'), odAddition: real('od_addition'),
  ogSphere: real('og_sphere'), ogCylinder: real('og_cylinder'), ogAxis: real('og_axis'), ogAddition: real('og_addition'),
  pupillaryDistance: real('pupillary_distance'),
  lensOptions: text('lens_options'),
  lensTint: text('lens_tint'),
  isContactLens: boolean('is_contact_lens').default(false),
  lensBrand: text('lens_brand'),
}, (t) => [
  unique().on(t.shopId, t.desktopId)
]);

export const obInvoices = pgTable('ob_invoices', {
  id: serial('id').primaryKey(),
  shopId: integer('shop_id').notNull().references(() => shops.id, { onDelete: 'cascade' }),
  desktopId: integer('desktop_id').notNull(),
  orderNumber: text('order_number').notNull(),
  clientDesktopId: integer('client_desktop_id').notNull(),
  totalAmount: real('total_amount').default(0),
  discount: real('discount').default(0),
  depositPaid: real('deposit_paid').default(0),
  remainingBalance: real('remaining_balance').default(0),
  deliveryStatus: text('delivery_status'),
  purchaseCost: real('purchase_cost').default(0),
  dateCreated: text('date_created'),
  notes: text('notes'),
  createdBy: text('created_by'),
}, (t) => [
  unique().on(t.shopId, t.desktopId)
]);

export const obInvoiceItems = pgTable('ob_invoice_items', {
  id: serial('id').primaryKey(),
  shopId: integer('shop_id').notNull().references(() => shops.id, { onDelete: 'cascade' }),
  desktopId: integer('desktop_id').notNull(),
  invoiceDesktopId: integer('invoice_desktop_id').notNull(),
  itemName: text('item_name').notNull(),
  category: text('category'),
  quantity: integer('quantity').default(1),
  unitPrice: real('unit_price').default(0),
  purchasePrice: real('purchase_price').default(0),
  isOffert: boolean('is_offert').default(false),
}, (t) => [
  unique().on(t.shopId, t.desktopId)
]);

export const obInvoicePayments = pgTable('ob_invoice_payments', {
  id: serial('id').primaryKey(),
  shopId: integer('shop_id').notNull().references(() => shops.id, { onDelete: 'cascade' }),
  desktopId: integer('desktop_id').notNull(),
  invoiceDesktopId: integer('invoice_desktop_id').notNull(),
  amount: real('amount').default(0),
  datePaid: text('date_paid'),
  method: text('method'),
  notes: text('notes'),
}, (t) => [
  unique().on(t.shopId, t.desktopId)
]);

export const obInventory = pgTable('ob_inventory', {
  id: serial('id').primaryKey(),
  shopId: integer('shop_id').notNull().references(() => shops.id, { onDelete: 'cascade' }),
  desktopId: integer('desktop_id').notNull(),
  itemType: text('item_type'),
  name: text('name').notNull(),
  category: text('category'),
  subCategory: text('sub_category'),
  defaultPrice: real('default_price').default(0),
  purchasePrice: real('purchase_price').default(0),
  stockCount: integer('stock_count').default(0),
  isArchived: boolean('is_archived').default(false),
}, (t) => [
  unique().on(t.shopId, t.desktopId)
]);

export const obInventoryBatches = pgTable('ob_inventory_batches', {
  id: serial('id').primaryKey(),
  shopId: integer('shop_id').notNull().references(() => shops.id, { onDelete: 'cascade' }),
  desktopId: integer('desktop_id').notNull(),
  inventoryDesktopId: integer('inventory_desktop_id').notNull(),
  purchasePrice: real('purchase_price').default(0),
  salePrice: real('sale_price').default(0),
  stockCount: integer('stock_count').default(0),
}, (t) => [
  unique().on(t.shopId, t.desktopId)
]);

export const obProviders = pgTable('ob_providers', {
  id: serial('id').primaryKey(),
  shopId: integer('shop_id').notNull().references(() => shops.id, { onDelete: 'cascade' }),
  desktopId: integer('desktop_id').notNull(),
  name: text('name').notNull(),
  phone: text('phone'),
  email: text('email'),
  address: text('address'),
  isDeleted: boolean('is_deleted').default(false),
}, (t) => [
  unique().on(t.shopId, t.desktopId)
]);

export const obExpenses = pgTable('ob_expenses', {
  id: serial('id').primaryKey(),
  shopId: integer('shop_id').notNull().references(() => shops.id, { onDelete: 'cascade' }),
  desktopId: integer('desktop_id').notNull(),
  date: text('date'),
  category: text('category'),
  amount: real('amount').default(0),
  method: text('method'),
  notes: text('notes'),
}, (t) => [
  unique().on(t.shopId, t.desktopId)
]);

export const obAppointments = pgTable('ob_appointments', {
  id: serial('id').primaryKey(),
  shopId: integer('shop_id').notNull().references(() => shops.id, { onDelete: 'cascade' }),
  desktopId: integer('desktop_id').notNull(),
  type: text('type').notNull(),
  appointmentDate: text('appointment_date'),
  title: text('title'),
  clientDesktopId: integer('client_desktop_id'),
  providerDesktopId: integer('provider_desktop_id'),
  status: text('status').default('Planifié'),
  notes: text('notes'),
  createdAt: text('created_at'),
}, (t) => [
  unique().on(t.shopId, t.desktopId)
]);

export const obAppointmentItems = pgTable('ob_appointment_items', {
  id: serial('id').primaryKey(),
  shopId: integer('shop_id').notNull().references(() => shops.id, { onDelete: 'cascade' }),
  desktopId: integer('desktop_id').notNull(),
  appointmentDesktopId: integer('appointment_desktop_id').notNull(),
  itemName: text('item_name').notNull(),
  category: text('category'),
  quantity: integer('quantity').default(0),
  receivedQuantity: integer('received_quantity'),
  purchasePrice: real('purchase_price').default(0),
  salePrice: real('sale_price').default(0),
}, (t) => [
  unique().on(t.shopId, t.desktopId)
]);
