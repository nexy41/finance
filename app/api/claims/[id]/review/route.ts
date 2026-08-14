import { and, eq } from "drizzle-orm";
import { getChatGPTUser } from "../../../../chatgpt-auth";
import { getDb } from "../../../../../db";
import { claimReviewActions, claims, users } from "../../../../../db/schema";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const identity = await getChatGPTUser();
  if (!identity) return Response.json({ error: "Sign in is required." }, { status: 401 });
  const db = getDb();
  const [reviewer] = await db.select().from(users).where(eq(users.id, identity.userId)).limit(1);
  if (!reviewer || reviewer.role !== "admin") return Response.json({ error: "Admin access is required." }, { status: 403 });
  const { id } = await params;
  const [claim] = await db.select().from(claims).where(eq(claims.id, id)).limit(1);
  if (!claim) return Response.json({ error: "Claim not found." }, { status: 404 });
  if (claim.ownerUserId === reviewer.id) return Response.json({ error: "An admin cannot review their own claim." }, { status: 403 });
  if (claim.status !== "pending_review" && claim.status !== "under_review") return Response.json({ error: "This claim has already been decided." }, { status: 409 });
  const body = await request.json() as { action?: "approved" | "denied" | "needs_information"; reason?: string };
  if (!body.action || (body.action !== "approved" && !body.reason?.trim())) return Response.json({ error: "A reason is required for this decision." }, { status: 400 });
  const nextStatus = body.action;
  await db.batch([
    db.update(claims).set({ status: nextStatus }).where(and(eq(claims.id, claim.id), eq(claims.status, claim.status))),
    db.insert(claimReviewActions).values({ id: crypto.randomUUID(), claimId: claim.id, reviewerUserId: reviewer.id, action: body.action, reason: body.reason?.trim() || null, previousStatus: claim.status, newStatus: nextStatus }),
  ]);
  return Response.json({ status: nextStatus });
}
