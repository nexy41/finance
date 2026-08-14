import { env } from "cloudflare:workers";
import { eq } from "drizzle-orm";
import { getChatGPTUser } from "../../chatgpt-auth";
import { getDb } from "../../../db";
import { users } from "../../../db/schema";

const key = "invoice-templates/current.pdf";

export async function GET(request: Request) {
  const saved = await env.FILES.get(key);
  if (saved) return new Response(saved.body, { headers: { "Content-Type": "application/pdf", "Cache-Control": "no-store" } });
  return Response.redirect(new URL("/official-quotation-template.pdf", request.url), 302);
}

async function currentAdmin() {
  const identity = await getChatGPTUser();
  if (!identity) return null;
  const db = getDb();
  await db.insert(users).values({ id: identity.userId, email: identity.email, displayName: identity.displayName }).onConflictDoNothing();
  const [user] = await db.select().from(users).where(eq(users.id, identity.userId)).limit(1);
  return user?.role === "admin" ? user : null;
}

export async function POST(request: Request) {
  if (!await currentAdmin()) return Response.json({ error: "Only administrators can replace the shared template." }, { status: 403 });
  const form = await request.formData();
  const template = form.get("template");
  if (!(template instanceof File) || template.type !== "application/pdf") return Response.json({ error: "A PDF template is required." }, { status: 400 });
  if (template.size > 10 * 1024 * 1024) return Response.json({ error: "Template must be 10 MB or smaller." }, { status: 400 });
  await env.FILES.put(key, template.stream(), { httpMetadata: { contentType: "application/pdf" }, customMetadata: { filename: template.name, updatedAt: new Date().toISOString() } });
  return Response.json({ ok: true });
}
