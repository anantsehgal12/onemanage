import { clerkClient } from "@clerk/nextjs/server";
import { eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/db/schema";
import { handler, pick, syncCurrent, HttpError } from "@/lib/api";
import { removeUser } from "@/lib/sync";

export const GET = handler(async (uid) => (await db.select().from(users).where(eq(users.id, uid)))[0]);
export const PATCH = handler(async (uid, req) => {
  await (await clerkClient()).users.updateUser(uid, pick(await req.json(), ["firstName", "lastName"]));
  await syncCurrent();
});
export const DELETE = handler(async (uid) => {
  const r = await db.execute(sql`SELECT 1 FROM organization_members a WHERE a.user_id=${uid} AND a.role='owner'
    AND EXISTS (SELECT 1 FROM organization_members b WHERE b.organization_id=a.organization_id AND b.user_id<>${uid})
    AND NOT EXISTS (SELECT 1 FROM organization_members c WHERE c.organization_id=a.organization_id AND c.user_id<>${uid} AND c.role='owner')`);
  if (r.rows.length) throw new HttpError(409, "Make someone else an owner first");
  await (await clerkClient()).users.deleteUser(uid);
  await removeUser(uid);
});
