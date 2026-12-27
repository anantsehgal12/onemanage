"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowLeft, Check, ShieldCheck } from "lucide-react"

import { DotGrid } from "@/components/custom/DotGrid"
import { cn } from "@/lib/utils"

type AuthShellProps = {
  children: ReactNode
  badge?: string
  heading: string
  subheading: string
}

const HIGHLIGHTS = [
  "Create invoices & automate reminders in seconds",
  "Track receivables, payables & tax breakdowns live",
  "Bank-grade SSO, audit logs & role-based access",
]

export function AuthShell({
  children,
  badge = "oneManage Auth",
  heading,
  subheading,
}: AuthShellProps) {
  return (
    <div className="relative isolate flex min-h-dvh w-full flex-col overflow-x-clip bg-background text-foreground">
      {/* Interactive lime dotted background from your landing page */}
      <DotGrid spacing={26} radius={190} accent="#c6f135" accentInk="#5f7d0a" />

      {/* Top minimal bar */}
      <header className="relative z-10 mx-auto flex w-full max-w-[1500px] items-center justify-between px-4 py-4 sm:px-6 md:py-5 lg:px-12">
        <Link
          href="/"
          className="font-[family-name:var(--font-manrope)] text-xl font-extrabold tracking-tight"
        >
          <span>one</span>
          <span className="text-[#c6f135]">Manage.</span>
        </Link>

        <Link
          href="/"
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border border-foreground/10 bg-foreground/[0.04] px-3.5 py-1.5",
            "font-[family-name:var(--font-manrope)] text-xs font-semibold text-foreground/80",
            "transition-colors hover:bg-foreground/[0.08] hover:text-foreground"
          )}
        >
          <ArrowLeft className="size-3.5" />
          Back to site
        </Link>
      </header>

      {/* Main split container */}
      <main className="relative z-10 mx-auto grid w-full max-w-[1500px] flex-1 items-center gap-8 px-4 pt-4 pb-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-12 lg:px-12">
        {/* Left: Brand context + Auth card */}
        <div className="mx-auto flex w-full max-w-[460px] flex-col items-center lg:mx-0 lg:items-start">
          {/* Status / eyebrow chip */}
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-foreground/10 bg-card/80 px-3 py-1 text-[11px] font-medium tracking-wider text-muted-foreground uppercase backdrop-blur-md">
            <span className="size-1.5 rounded-full bg-[#c6f135]" />
            {badge}
          </div>

          <h1 className="text-center font-[family-name:var(--font-manrope)] text-3xl leading-[1.12] font-bold tracking-tight text-balance sm:text-4xl lg:text-left">
            {heading}
          </h1>
          <p className="mt-2.5 max-w-[40ch] text-center text-sm leading-relaxed text-muted-foreground text-pretty sm:text-base lg:text-left">
            {subheading}
          </p>

          {/* Clerk form mount */}
          <div className="mt-6 w-full">{children}</div>
        </div>

        {/* Right: Visual showcase panel (desktop & large tablets) */}
        <aside className="hidden lg:block">
          <div className="relative overflow-hidden rounded-4xl border border-foreground/10 bg-card/80 p-8 backdrop-blur-md shadow-[0_24px_60px_-32px_rgba(0,0,0,0.45)] dark:bg-neutral-900/65">
            {/* Soft lime ambient glow */}
            <div
              aria-hidden
              className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full opacity-55 blur-3xl"
              style={{
                background:
                  "radial-gradient(closest-side, rgba(198,241,53,0.35), transparent)",
              }}
            />

            <div className="relative">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 rounded-full border border-foreground/10 bg-foreground/[0.04] px-3 py-1 text-xs font-medium text-muted-foreground">
                  <ShieldCheck className="size-3.5 text-[#c6f135]" />
                  Secured by Clerk
                </span>
                <span className="font-[family-name:var(--font-dm-mono)] text-[11px] text-muted-foreground">
                  LIVE WORKSPACE
                </span>
              </div>

              <h2 className="mt-6 font-[family-name:var(--font-manrope)] text-2xl leading-snug font-bold tracking-tight text-balance xl:text-3xl">
                Total clarity over every{" "}
                <span className="inline-flex h-[0.95em] min-w-[0.95em] items-center justify-center rounded-[0.28em] bg-[#c6f135] px-[0.2em] align-middle text-[0.65em] leading-none font-extrabold text-black">
                  $
                </span>{" "}
                moving through your business.
              </h2>

              <ul className="mt-6 space-y-3">
                {HIGHLIGHTS.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm text-muted-foreground"
                  >
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#c6f135] text-black">
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                    <span className="text-foreground/90">{item}</span>
                  </li>
                ))}
              </ul>

              {/* Mini frosted product card preview matching HeroCards */}
              <div className="mt-8 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-foreground/10 bg-background/70 p-4 backdrop-blur-sm dark:bg-black/40">
                  <p className="text-[11px] font-medium text-muted-foreground">
                    Collected this month
                  </p>
                  <p className="mt-1 font-[family-name:var(--font-manrope)] text-2xl font-bold tracking-tight tabular-nums">
                    $48,920
                  </p>
                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-foreground/10">
                    <div className="h-full w-[78%] rounded-full bg-[#c6f135]" />
                  </div>
                  <p className="mt-1.5 text-[10px] text-muted-foreground">
                    78% of invoiced target
                  </p>
                </div>

                <div className="rounded-2xl border border-foreground/10 bg-background/70 p-4 backdrop-blur-sm dark:bg-black/40">
                  <p className="text-[11px] font-medium text-muted-foreground">
                    Active invoices
                  </p>
                  <div className="mt-2 space-y-2">
                    {[
                      { id: "INV-1042", status: "Paid", dot: "bg-[#c6f135]" },
                      { id: "INV-1043", status: "Pending", dot: "bg-amber-400" },
                    ].map((row) => (
                      <div
                        key={row.id}
                        className="flex items-center justify-between text-xs"
                      >
                        <span className="font-[family-name:var(--font-dm-mono)] text-[11px] text-foreground/90">
                          {row.id}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
                          <span className={cn("size-1.5 rounded-full", row.dot)} />
                          {row.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </main>
    </div>
  )
}
