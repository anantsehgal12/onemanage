import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/lib/db";
import { organizations as o, organizationMembers as m, orgDetails as d } from "@/db/schema";
import { handler, pick, HttpError } from "@/lib/api";

const list = (uid: string) => db.select({ id: o.id, name: o.name, role: m.role, onboardedAt: o.onboardedAt })
  .from(m).innerJoin(o, eq(o.id, m.organizationId)).where(eq(m.userId, uid));
export const GET = handler(list);

// Create, or finish the placeholder made at sign-up
export const POST = handler(async (uid, req) => {
  const body = await req.json();
  const { name } = pick(body, ["name"]);
  if (!name) throw new HttpError(400, "Enter an organisation name");
  const det = pick(body, ["industry", "teamSize", "website", "phone", "address", "timezone", "currency"]);
  const [draft] = await db.select({ id: o.id }).from(m).innerJoin(o, eq(o.id, m.organizationId))
    .where(and(eq(m.userId, uid), eq(m.role, "owner"), isNull(o.onboardedAt))).limit(1);
  const id = draft?.id ?? crypto.randomUUID();
  const org = db.insert(o).values({ id, name, onboardedAt: new Date() })
    .onConflictDoUpdate({ target: o.id, set: { name, onboardedAt: new Date() } });
  const details = db.insert(d).values({ organizationId: id, ...det })
    .onConflictDoUpdate({ target: d.organizationId, set: { ...det, updatedAt: new Date() } });
  const member = db.insert(m).values({ organizationId: id, userId: uid, role: "owner" }).onConflictDoNothing();
  await db.batch([org, details, member]);
  return { id };
});
