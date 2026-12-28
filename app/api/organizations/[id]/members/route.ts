import { and, eq, ilike } from "drizzle-orm";
import { db } from "@/lib/db";
import { organizationMembers as m, users as u } from "@/db/schema";
import { handler, requireRole, HttpError } from "@/lib/api";

const roles = ["owner", "admin", "member"];
const where = (id: string, userId: string) => and(eq(m.organizationId, id), eq(m.userId, userId));
async function keepOwner(id: string, userId: string) {
  const owners = await db.select().from(m).where(and(eq(m.organizationId, id), eq(m.role, "owner")));
  if (owners.length === 1 && owners[0].userId === userId) throw new HttpError(409, "Keep at least one owner");
}
export const GET = handler(async (uid, _r, id) => {
  await requireRole(id, uid);
  return db.select({ userId: u.id, email: u.email, name: u.firstName, role: m.role })
    .from(m).innerJoin(u, eq(u.id, m.userId)).where(eq(m.organizationId, id));
});
export const POST = handler(async (uid, req, id) => {
  await requireRole(id, uid, "owner");
  const { email, role = "member" } = await req.json();
  if (!roles.includes(role)) throw new HttpError(400, "Unknown role");
  const safe = String(email ?? "").trim().replace(/[\\%_]/g, "\\$&");
  const [found] = await db.select().from(u).where(ilike(u.email, safe));
  if (!found) throw new HttpError(404, "Ask them to sign up first, then add them");
  await db.insert(m).values({ organizationId: id, userId: found.id, role }).onConflictDoNothing();
});
export const PATCH = handler(async (uid, req, id) => {
  await requireRole(id, uid, "owner");
  const { userId, role } = await req.json();
  if (!roles.includes(role)) throw new HttpError(400, "Unknown role");
  if (role !== "owner") await keepOwner(id, userId);
  await db.update(m).set({ role }).where(where(id, userId));
});
export const DELETE = handler(async (uid, req, id) => {
  const { userId } = await req.json();
  await requireRole(id, uid, userId === uid ? "member" : "owner");
  await keepOwner(id, userId);
  await db.delete(m).where(where(id, userId));
});
