import { auth, currentUser } from "@clerk/nextjs/server";
import { and, eq } from "drizzle-orm";
import { db } from "./db";
import { organizationMembers as m } from "@/db/schema";
import { syncUser } from "./sync";

export class HttpError extends Error { constructor(public status: number, msg: string) { super(msg); } }
const rank = { member: 1, admin: 2, owner: 3 } as const;
export type Role = keyof typeof rank;
type Ctx = { params: Promise<{ id?: string }> };

export function handler(fn: (userId: string, req: Request, id: string) => Promise<unknown>) {
  return async (req: Request, ctx: Ctx) => {
    try {
      const { userId } = await auth();
      if (!userId) throw new HttpError(401, "Sign in first");
      const p = await ctx.params;
      return Response.json((await fn(userId, req, p?.id ?? "")) ?? { ok: true });
    } catch (e) {
      if (e instanceof HttpError) return Response.json({ error: e.message }, { status: e.status });
      console.error(e);
      return Response.json({ error: "Something went wrong. Try again." }, { status: 500 });
    }
  };
}
export async function requireRole(orgId: string, userId: string, min: Role = "member") {
  const [r] = await db.select().from(m).where(and(eq(m.organizationId, orgId), eq(m.userId, userId)));
  if (!r) throw new HttpError(404, "Organisation not found");
  if (rank[r.role as Role] < rank[min]) throw new HttpError(403, `Only ${min}s can do this`);
}
export function pick(body: any, keys: string[]) {
  return Object.fromEntries(keys.filter((k) => typeof body?.[k] === "string").map((k) => [k, body[k].trim().slice(0, 500)]));
}
export async function syncCurrent() {
  const c = await currentUser();
  if (!c) return null;
  await syncUser({ id: c.id, email: c.primaryEmailAddress?.emailAddress ?? null, firstName: c.firstName, lastName: c.lastName, imageUrl: c.imageUrl });
  return c.id;
}
