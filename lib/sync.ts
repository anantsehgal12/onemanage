import { sql, eq, and, isNotNull } from "drizzle-orm";
import { db } from "./db";
import { users, organizations as o, organizationMembers as m } from "@/db/schema";

type U = { id: string; email: string | null; firstName: string | null; lastName: string | null; imageUrl: string | null };

export async function syncUser(u: U) {
  await db.insert(users).values(u).onConflictDoUpdate({ target: users.id, set: { ...u, updatedAt: new Date() } });
  const [has] = await db.select().from(m).where(eq(m.userId, u.id)).limit(1);
  if (has) return;
  // One atomic, repeat-safe statement: org + details + owner membership
  const id = `org_${u.id}`, name = `${u.firstName ?? "My"}'s workspace`;
  await db.execute(sql`
    WITH org AS (INSERT INTO organizations (id, name) VALUES (${id}, ${name}) ON CONFLICT DO NOTHING RETURNING id),
    d AS (INSERT INTO org_details (organization_id) SELECT id FROM org)
    INSERT INTO organization_members (organization_id, user_id, role) SELECT id, ${u.id}, 'owner' FROM org`);
}

export async function hasOrg(userId: string) {
  const [r] = await db.select({ id: o.id }).from(m).innerJoin(o, eq(o.id, m.organizationId))
    .where(and(eq(m.userId, userId), isNotNull(o.onboardedAt))).limit(1);
  return !!r;
}

export async function removeUser(id: string) {
  await db.delete(users).where(eq(users.id, id));
  await db.execute(sql`DELETE FROM organizations g WHERE NOT EXISTS (SELECT 1 FROM organization_members x WHERE x.organization_id = g.id)`);
  await db.execute(sql`UPDATE organization_members SET role='owner' WHERE (organization_id, user_id) IN (
    SELECT DISTINCT ON (organization_id) organization_id, user_id FROM organization_members x
    WHERE NOT EXISTS (SELECT 1 FROM organization_members y WHERE y.organization_id=x.organization_id AND y.role='owner')
    ORDER BY organization_id, created_at)`);
}
