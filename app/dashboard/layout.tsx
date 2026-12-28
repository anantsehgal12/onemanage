import { auth } from "@clerk/nextjs/server";
import { and, eq, isNotNull } from "drizzle-orm";
import AppSidebar from "@/components/app-sidebar";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { db } from "@/lib/db";
import { organizations as o, organizationMembers as m } from "@/db/schema";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const { userId } = await auth();
  const orgs = userId
    ? await db.select({ id: o.id, name: o.name }).from(m).innerJoin(o, eq(o.id, m.organizationId))
        .where(and(eq(m.userId, userId), isNotNull(o.onboardedAt)))
    : [];
  return (
    <SidebarProvider>
      <AppSidebar orgs={orgs} />
      <SidebarInset>
        <header className="flex h-14 items-center px-4">
          <SidebarTrigger />
        </header>
        <div className="mx-auto w-full max-w-5xl px-5 pb-10">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}