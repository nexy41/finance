import { and, desc, eq } from "drizzle-orm";
import { getChatGPTUser } from "../../chatgpt-auth";
import { getDb } from "../../../db";
import { claims, users } from "../../../db/schema";

async function currentUser() {
  const identity = await getChatGPTUser();
  if (!identity) return null;
  const db = getDb();
  await db.insert(users).values({ id: identity.userId, email: identity.email, displayName: identity.displayName }).onConflictDoNothing();
  const [user] = await db.select().from(users).where(eq(users.id, identity.userId)).limit(1);
  return user ?? null;
}

export async function GET() {
  const user = await currentUser();
  if (!user) return Response.json({ error: "Sign in is required." }, { status: 401 });
  const db = getDb();
  const rows = user.role === "admin"
    ? await db.select().from(claims).orderBy(desc(claims.createdAt))
    : await db.select().from(claims).where(eq(claims.ownerUserId, user.id)).orderBy(desc(claims.createdAt));
  return Response.json({ claims: rows, role: user.role });
}

export async function POST(request: Request) {
  const user = await currentUser();
  if (!user) return Response.json({ error: "Sign in is required." }, { status: 401 });
  const body = await request.json() as { merchant?: string; receiptDate?: string; amountCents?: number; category?: string; receiptNumber?: string };
  const merchant = body.merchant?.trim();
  if (!merchant || !Number.isInteger(body.amountCents) || body.amountCents <= 0) {
    return Response.json({ error: "Merchant and a positive MYR amount are required." }, { status: 400 });
  }
  const claim = { id: crypto.randomUUID(), ownerUserId: user.id, merchant, receiptDate: body.receiptDate?.trim() || null, amountCents: body.amountCents, category: body.category?.trim() || null, receiptNumber: body.receiptNumber?.trim() || null, status: "pending_review" as const, submittedAt: new Date().toISOString() };
  const db = getDb();
  await db.insert(claims).values(claim);
  return Response.json({ claim }, { status: 201 });
}
