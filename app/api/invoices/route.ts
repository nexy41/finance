import { asc, eq, sql } from "drizzle-orm";
import { getChatGPTUser } from "../../chatgpt-auth";
import { getDb } from "../../../db";
import { invoices, users } from "../../../db/schema";

function initials(company: string) { return company.match(/[A-Za-z0-9]+/g)?.map(word => word[0]).join("").slice(0, 8).toUpperCase() || "CLIENT"; }
async function currentUser() { const identity = await getChatGPTUser(); if (!identity) return null; const db = getDb(); await db.insert(users).values({ id: identity.userId, email: identity.email, displayName: identity.displayName }).onConflictDoNothing(); const [user] = await db.select().from(users).where(eq(users.id, identity.userId)).limit(1); return user ?? null; }
export async function POST(request: Request) {
  const user = await currentUser(); if (!user || !["admin", "invoice_creator"].includes(user.role)) return Response.json({ error: "Invoice access is required." }, { status: 403 });
  const body = await request.json() as { documentType?: "quotation" | "invoice"; company?: string; address?: string; trainingTitle?: string; trainingDuration?: string; unitCost?: number; quantity?: number };
  const company = body.company?.trim(); const unitCost = Number(body.unitCost); const quantity = Number(body.quantity);
  if (!company || !body.trainingTitle?.trim() || !Number.isFinite(unitCost) || unitCost <= 0 || !Number.isInteger(quantity) || quantity < 1) return Response.json({ error: "Company, training title, unit cost, and quantity are required." }, { status: 400 });
  const db = getDb(); const prefix = initials(company); const existing = await db.select({ count: sql<number>`count(*)` }).from(invoices).where(eq(invoices.clientName, company)); const customerId = `${prefix}-${String((existing[0]?.count ?? 0) + 1).padStart(3, "0")}`;
  const latest = await db.select({ number: invoices.finalInvoiceNumber }).from(invoices).orderBy(asc(invoices.createdAt)); const last = Math.max(35, ...latest.map(row => Number(row.number?.match(/(\d+)$/)?.[1]) || 0)); const number = String(last + 1).padStart(5, "0"); const cents = Math.round(unitCost * 100); const total = cents * quantity;
  const record = { id: crypto.randomUUID(), documentType: body.documentType === "invoice" ? "invoice" as const : "quotation" as const, status: "draft", finalInvoiceNumber: number, clientName: company, clientAddress: body.address?.trim() || null, customerId, trainingTitle: body.trainingTitle.trim(), trainingDuration: body.trainingDuration?.trim() || null, unitCostCents: cents, quantity, subtotalCents: total, totalCents: total, creatorUserId: user.id };
  await db.insert(invoices).values(record); return Response.json({ invoice: record, issueDate: new Date().toISOString(), validUntil: new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString() }, { status: 201 });
}
