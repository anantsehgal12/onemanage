"use client"

import Link from "next/link"
import { useClerk, UserButton, useUser } from "@clerk/nextjs"
import { LayoutDashboard, LogOut, Menu, UserCog, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  useSidebar,
} from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"

type NavLink = { label: string; href: string }

/** Hamburger that toggles the sidebar. Must live inside <SidebarProvider>. */
function MenuButton() {
  const { toggleSidebar, openMobile } = useSidebar()

  return (
    <button
      type="button"
      onClick={toggleSidebar}
      aria-label="Open menu"
      aria-expanded={openMobile}
      className={cn(
        "bg-foreground/[0.15] hover:bg-foreground/[0.2] inline-flex size-10 items-center justify-center rounded-md",
        "transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#c6f135]"
      )}
    >
      <Menu className="size-5" />
    </button>
  )
}

const limeBtn =
  "h-12 w-full rounded-md bg-[#c6f135] font-[family-name:var(--font-manrope)] font-bold tracking-tight !text-black hover:bg-[#b8e32a]"

const quietBtn =
  "hover:bg-foreground/[0.08] bg-foreground/[0.06] inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-md " +
  "font-[family-name:var(--font-manrope)] text-sm font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#c6f135]"

/** Signed out: Start free. Signed in: who you are + dashboard, account, sign out. */
function AccountFooter({ onNavigate }: { onNavigate: () => void }) {
  const { isLoaded, isSignedIn } = useUser()
  const { signOut, openUserProfile } = useClerk()
  const auth = process.env.AUTHURL
  const dash = process.env.DASH

  if (!isLoaded) return <div aria-hidden className="bg-foreground/[0.1] h-12 animate-pulse rounded-md" />

  if (!isSignedIn) {
    return (
      <div className="flex flex-col gap-2">
        <Button asChild className={limeBtn}>
          <Link href={auth ?? '/'} onClick={onNavigate}>
            Start free
          </Link>
        </Button>
        <Link
          href={auth ?? '/'}
          onClick={onNavigate}
          className="hover:bg-foreground/[0.06] flex h-10 items-center justify-center rounded-md font-[family-name:var(--font-manrope)] text-sm font-semibold transition-colors"
        >
          Sign in
        </Link>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-3 px-1 pb-1">
        </div>

      <Button asChild className={limeBtn}>
        <Link href={dash ?? '/'} onClick={onNavigate}>
          <LayoutDashboard className="size-4" />
          Dashboard
        </Link>
      </Button>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => {
            onNavigate()
            openUserProfile()
          }}
          className={quietBtn}
        >
          <UserCog className="size-4" />
          Account
        </button>
        <button
          type="button"
          onClick={() => {
            onNavigate()
            signOut({ redirectUrl: "/" })
          }}
          className={cn(quietBtn, "text-destructive")}
        >
          <LogOut className="size-4" />
          Sign out
        </button>
      </div>
    </div>
  )
}

/** The panel's contents. Must live inside <SidebarProvider>. */
function Panel({ links }: { links: NavLink[] }) {
  const { setOpenMobile } = useSidebar()
  const close = () => setOpenMobile(false)

  return (
    // The mobile Sheet ignores `variant`, so the "inset" look is drawn here:
    // a rounded card floating inside the sidebar surface.
    <div className="ring-foreground/10 bg-background m-2 flex min-h-0 flex-1 flex-col rounded-xl shadow-sm ring-1">
      <SidebarHeader className="flex-row items-center justify-between p-4 pb-2">
        <Link
          href="/"
          onClick={close}
          className="font-[family-name:var(--font-manrope)] text-xl font-extrabold tracking-tight"
        >
          <span>one</span>
          <span className="text-[#c6f135]">Manage.</span>
        </Link>

        <button
          type="button"
          onClick={close}
          aria-label="Close menu"
          className="hover:bg-foreground/[0.08] inline-flex size-9 items-center justify-center rounded-md transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#c6f135]"
        >
          <X className="size-5" />
        </button>
      </SidebarHeader>

      <SidebarContent className="px-2 py-2">
        <SidebarMenu className="gap-1">
          {links.map((link) => (
            <SidebarMenuItem key={link.label}>
              <SidebarMenuButton
                asChild
                size="lg"
                className="font-[family-name:var(--font-manrope)] text-base font-semibold"
              >
                <Link href={link.href} onClick={close}>
                  {link.label}
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>

      <SidebarFooter className="p-4 pt-2">
        <AccountFooter onNavigate={close} />
      </SidebarFooter>
    </div>
  )
}

/**
 * Right-hand slide-in menu for screens below `md`, built on shadcn's Sidebar.
 *
 * - `SidebarProvider` normally renders a full-height flex wrapper; it is shrunk to just
 *   wrap the hamburger so it can sit inside the header.
 * - Below 768px shadcn renders the Sidebar as a Sheet (slides in from `side`). From `md`
 *   up the whole thing is hidden, because the centre nav pill takes over.
 */
export function MobileNav({ links, className }: { links: NavLink[]; className?: string }) {
  return (
    <SidebarProvider
      defaultOpen={false}
      className={cn(
        // undo the provider's full-screen wrapper + inset background
        "min-h-0 w-auto bg-transparent has-data-[variant=inset]:bg-transparent",
        "md:hidden",
        className
      )}
    >
      <MenuButton />

      <Sidebar side="right" variant="inset" collapsible="offcanvas">
        <Panel links={links} />
      </Sidebar>
    </SidebarProvider>
  )
}