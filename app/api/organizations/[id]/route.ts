import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { organizations as o } from "@/db/schema";
import { handler, pick, requireRole, HttpError } from "@/lib/api";

export const GET = handler(async (uid, _r, id) => {
  await requireRole(id, uid);
  return (await db.select().from(o).where(eq(o.id, id)))[0];
});
export const PATCH = handler(async (uid, req, id) => {
  await requireRole(id, uid, "admin");
  const { name } = pick(await req.json(), ["name"]);
  if (!name) throw new HttpError(400, "Enter an organisation name");
  await db.update(o).set({ name, updatedAt: new Date() }).where(eq(o.id, id));
});
export const DELETE = handler(async (uid, _r, id) => {
  await requireRole(id, uid, "owner");
  await db.delete(o).where(eq(o.id, id));
});
