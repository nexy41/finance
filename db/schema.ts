import { integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: text("id").primaryKey(), email: text("email").notNull(), displayName: text("display_name").notNull(),
  role: text("role", { enum: ["user", "admin", "invoice_creator"] }).notNull().default("user"),
  createdAt: text("created_at").notNull().default("(datetime('now'))"),
}, (table) => [uniqueIndex("users_email_unique").on(table.email)]);
export const claims = sqliteTable("claims", {
  id: text("id").primaryKey(), ownerUserId: text("owner_user_id").notNull().references(() => users.id),
  status: text("status", { enum: ["draft", "pending_review", "under_review", "approved", "denied", "needs_information", "paid"] }).notNull().default("draft"),
  merchant: text("merchant").notNull(), receiptDate: text("receipt_date"), amountCents: integer("amount_cents").notNull(), currency: text("currency").notNull().default("MYR"), category: text("category"), receiptNumber: text("receipt_number"),
  createdAt: text("created_at").notNull().default("(datetime('now'))"), submittedAt: text("submitted_at"),
});
export const claimReviewActions = sqliteTable("claim_review_actions", {
  id: text("id").primaryKey(), claimId: text("claim_id").notNull().references(() => claims.id), reviewerUserId: text("reviewer_user_id").notNull().references(() => users.id),
  action: text("action").notNull(), reason: text("reason"), previousStatus: text("previous_status").notNull(), newStatus: text("new_status").notNull(), createdAt: text("created_at").notNull().default("(datetime('now'))"),
});
export const invoices = sqliteTable("invoices", {
  id: text("id").primaryKey(), documentType: text("document_type", { enum: ["quotation", "invoice"] }).notNull().default("quotation"), status: text("status").notNull().default("draft"), finalInvoiceNumber: text("final_invoice_number"), clientName: text("client_name").notNull(), clientAddress: text("client_address"), customerId: text("customer_id"), trainingTitle: text("training_title"), trainingDuration: text("training_duration"), unitCostCents: integer("unit_cost_cents"), quantity: integer("quantity"), currency: text("currency").notNull().default("MYR"), subtotalCents: integer("subtotal_cents").notNull(), discountCents: integer("discount_cents").notNull().default(0), totalCents: integer("total_cents").notNull(), creatorUserId: text("creator_user_id").notNull().references(() => users.id), createdAt: text("created_at").notNull().default("(datetime('now'))"),
}, (table) => [uniqueIndex("invoices_final_number_unique").on(table.finalInvoiceNumber)]);
