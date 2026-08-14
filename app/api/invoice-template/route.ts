import { env } from "cloudflare:workers";
import { eq } from "drizzle-orm";
import { getChatGPTUser } from "../../chatgpt-auth";
import { ensureLocalSchema, getDb } from "../../../db";
import { users } from "../../../db/schema";

const key = "invoice-templates/current.pdf";

export async function GET(request: Request) {
  const saved = await env.FILES.get(key);
  if (saved) return new Response(saved.body, { headers: { "Content-Type": "application/pdf", "Cache-Control": "no-store" } });
  return Response.redirect(new URL("/official-quotation-template.pdf", request.url), 302);
}

async function currentUser() {
  const identity = await getChatGPTUser();
  if (!identity) return null;
  await ensureLocalSchema();
  const db = getDb();
  await db.insert(users).values({ id: identity.userId, email: identity.email, displayName: identity.displayName }).onConflictDoNothing();
  const [user] = await db.select().from(users).where(eq(users.id, identity.userId)).limit(1);
  return user ?? null;
}

export async function POST(request: Request) {
  if (!await currentUser()) return Response.json({ error: "Sign in is required." }, { status: 401 });
  const form = await request.formData();
  const template = form.get("template");
  if (!(template instanceof File) || template.type !== "application/pdf") return Response.json({ error: "A PDF template is required." }, { status: 400 });
  if (template.size > 10 * 1024 * 1024) return Response.json({ error: "Template must be 10 MB or smaller." }, { status: 400 });
  await env.FILES.put(key, template.stream(), { httpMetadata: { contentType: "application/pdf" }, customMetadata: { filename: template.name, updatedAt: new Date().toISOString() } });
  return Response.json({ ok: true });
}
