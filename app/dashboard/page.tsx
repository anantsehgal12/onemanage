import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { and, eq, isNotNull, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { organizations as o, organizationMembers as m } from "@/db/schema";
import { card, primary } from "@/lib/ui";

export default async function Dashboard() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");
  const orgs = await db.select({
      id: o.id, name: o.name, role: m.role,
      members: sql<number>`(select count(*)::int from organization_members x where x.organization_id = organizations.id)`,
    }).from(m).innerJoin(o, eq(o.id, m.organizationId))
    .where(and(eq(m.userId, userId), isNotNull(o.onboardedAt)));
  if (!orgs.length) redirect("/api/auth/sync");
  const stats = [["Organisations", orgs.length], ["Owned by you", orgs.filter((g) => g.role === "owner").length]];
  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold tracking-tight">Dashboard</h1>
        <Link className={primary} href="/onboarding">Add organisation</Link>
      </header>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {stats.map(([name, value]) => (
          <div key={name} className={card}>
            <p className="text-sm text-muted-foreground">{name}</p>
            <p className="mt-1 text-3xl font-extrabold">{value}</p>
          </div>
        ))}
      </div>
      <section className="mt-6 overflow-hidden rounded-xl border border-border bg-card">
        <h2 className="border-b border-border px-5 py-4 text-sm font-bold">Your organisations</h2>
        <ul className="divide-y divide-border">
          {orgs.map((g) => (
            <li key={g.id}>
              <Link href={`/dashboard/${g.id}`} className="flex items-center gap-4 px-5 py-4 hover:bg-muted">
                <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#c6f135] font-extrabold text-[#151a0b]">{g.name[0]?.toUpperCase()}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-bold">{g.name}</span>
                  <span className="text-xs text-muted-foreground">{g.members} {g.members === 1 ? "member" : "members"}</span>
                </span>
                <span className="rounded-full border border-border px-2.5 py-0.5 text-xs font-semibold capitalize">{g.role}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}