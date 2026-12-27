import { Check, ShieldCheck } from "lucide-react"

import type { Geo } from "@/lib/geo"
import { cn } from "@/lib/utils"

const HIGHLIGHTS = [
  "Create invoices & automate reminders in seconds",
  "Track receivables, payables & tax breakdowns live",
  "SSO, audit logs, and granular permissions built in",
]

/** Sample figure, formatted in the visitor's currency (not converted) */
const SAMPLE_COLLECTED = 48920

export function AuthShowcase({
  geo,
  titleStart,
  titleEnd,
  description,
}: {
  geo: Geo
  titleStart: string
  titleEnd: string
  description: string
}) {
  const collected = new Intl.NumberFormat(geo.locale, {
    style: "currency",
    currency: geo.currency,
    currencyDisplay: "narrowSymbol",
    maximumFractionDigits: 0,
  }).format(SAMPLE_COLLECTED)

  return (
        <section className="hidden [@media(min-width:64rem)_and_(min-height:50rem)]:block rounded-4xl border border-foreground/10 bg-card/85 p-10 backdrop-blur-md dark:bg-neutral-900/70">
          <div className="relative">
            <div
              aria-hidden
              className="pointer-events-none absolute -top-24 -left-16 h-64 w-64 rounded-full opacity-55 blur-3xl"
              style={{
                background:
                  "radial-gradient(closest-side, rgba(198,241,53,0.35), transparent)",
              }}
            />

            <div className="relative">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-foreground/10 bg-foreground/[0.04] px-3 py-1 text-xs font-medium text-muted-foreground">
                  <ShieldCheck className="size-3.5 text-[#c6f135]" />
                  Clerk-secured workspace
                </span>
                <span className="font-[family-name:var(--font-dm-mono)] text-[11px] text-muted-foreground">
                  ONE-MANAGE.IO
                </span>
              </div>

              <h1 className="mt-6 max-w-2xl font-[family-name:var(--font-manrope)] text-3xl leading-[1.12] font-bold tracking-tight text-balance sm:text-4xl lg:text-5xl">
                {titleStart}{" "}
                <span className="inline-flex h-[0.95em] min-w-[0.95em] items-center justify-center rounded-[0.28em] bg-[#c6f135] px-[0.2em] align-middle text-[0.65em] leading-none font-extrabold text-black">
                  {geo.symbol}
                </span>{" "}
                {titleEnd}
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                {description}
              </p>

              <ul className="mt-6 space-y-3">
                {HIGHLIGHTS.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#c6f135] text-black">
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                    <span className="text-foreground/90">{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-foreground/10 bg-background/75 p-4 dark:bg-black/40">
                  <p className="text-[11px] font-medium text-muted-foreground">
                    Collected this month
                  </p>
                  <p className="mt-1 font-[family-name:var(--font-manrope)] text-2xl font-bold tracking-tight tabular-nums">
                    {collected}
                  </p>
                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-foreground/10">
                    <div className="h-full w-[78%] rounded-full bg-[#c6f135]" />
                  </div>
                  <p className="mt-1.5 text-[10px] text-muted-foreground">
                    78% of invoiced target
                  </p>
                </div>

                <div className="rounded-2xl border border-foreground/10 bg-background/75 p-4 dark:bg-black/40">
                  <p className="text-[11px] font-medium text-muted-foreground">
                    Active invoices
                  </p>
                  <div className="mt-2.5 space-y-2">
                    {[
                      { id: "INV-1042", status: "Paid", dot: "bg-[#c6f135]" },
                      { id: "INV-1043", status: "Pending", dot: "bg-amber-400" },
                    ].map((row) => (
                      <div
                        key={row.id}
                        className="flex items-center justify-between text-xs"
                      >
                        <span className="font-[family-name:var(--font-dm-mono)] text-[11px]">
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
        </section>
  )
}
