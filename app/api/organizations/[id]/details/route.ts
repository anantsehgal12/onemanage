import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { orgDetails as d } from "@/db/schema";
import { handler, pick, requireRole } from "@/lib/api";

const keys = ["industry", "teamSize", "website", "phone", "address", "timezone", "currency"];
export const GET = handler(async (uid, _r, id) => {
  await requireRole(id, uid);
  const [row] = await db.select().from(d).where(eq(d.organizationId, id));
  // integrations may hold secrets: admins only
  try { await requireRole(id, uid, "admin"); return row; } catch { const { integrations, ...safe } = row; return safe; }
});
export const PATCH = handler(async (uid, req, id) => {
  await requireRole(id, uid, "admin");
  const body = await req.json();
  const set: Record<string, unknown> = { ...pick(body, keys), updatedAt: new Date() };
  for (const k of ["settings", "integrations"]) if (body[k] && typeof body[k] === "object") set[k] = body[k];
  await db.update(d).set(set).where(eq(d.organizationId, id));
});
export const DELETE = handler(async (uid, _r, id) => {
  await requireRole(id, uid, "owner");
  await db.update(d).set({ industry: null, teamSize: null, website: null, phone: null, address: null,
    settings: {}, integrations: {}, updatedAt: new Date() }).where(eq(d.organizationId, id));
});
