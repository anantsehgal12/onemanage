"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { Check, ChevronDown, Tag } from "lucide-react"

import type { Geo } from "@/lib/geo"
import { buildPricing, PRICING, type BillingCycle, type ResolvedPlan } from "@/lib/pricing"
import { cn } from "@/lib/utils"

/* ------------------------------------------------------------------ */
/*  Billing toggle                                                     */
/* ------------------------------------------------------------------ */

function CycleToggle({
  value,
  onChange,
  discountPct,
}: {
  value: BillingCycle
  onChange: (c: BillingCycle) => void
  discountPct: number
}) {
  const options: { value: BillingCycle; label: string }[] = [
    { value: "monthly", label: "Monthly" },
    { value: "yearly", label: "Yearly" },
  ]

  return (
    <div
      role="group"
      aria-label="Billing period"
      className="bg-foreground/[0.06] border-foreground/10 relative grid grid-cols-2 rounded-full border p-1"
    >
      {/* sliding lime pill */}
      <span
        aria-hidden
        className={cn(
          "absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-[#c6f135] transition-transform duration-300 ease-out",
          value === "yearly" && "translate-x-full"
        )}
      />
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.value)}
            className={cn(
              "relative z-10 inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors outline-none sm:px-6",
              "focus-visible:ring-2 focus-visible:ring-[#c6f135]/60",
              active ? "text-black" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {o.label}
            {o.value === "yearly" && discountPct > 0 && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px] leading-none font-bold",
                  active ? "bg-black/10" : "bg-foreground/10"
                )}
              >
                -{discountPct}%
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Plan card                                                          */
/* ------------------------------------------------------------------ */

function PlanCard({
  plan,
  cycle,
  fmt,
}: {
  plan: ResolvedPlan
  cycle: BillingCycle
  fmt: (n: number) => string
}) {
  const yearly = cycle === "yearly"
  const price = yearly ? plan.yearlyMonthly : plan.monthly

  let big: string
  let sub: string
  if (plan.kind === "custom") {
    big = "Custom"
    sub = plan.unit ?? ""
  } else if (plan.kind === "free") {
    big = fmt(0)
    sub = plan.unit ?? ""
  } else {
    big = fmt(price ?? 0)
    sub = yearly ? `per month, billed ${fmt(plan.yearlyTotal ?? 0)} yearly` : "per month, billed monthly"
  }

  return (
    <div
      className={cn(
        "relative flex flex-col rounded-2xl border p-5 backdrop-blur-md sm:p-6",
        plan.highlighted
          ? "bg-card border-[#c6f135] shadow-[0_24px_70px_-30px_rgba(150,190,20,0.65)] xl:-translate-y-2"
          : "border-foreground/10 bg-card/90",
        // on phones, lead with the recommended plan
        plan.highlighted && "order-first md:order-none"
      )}
    >
      {plan.badge && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#c6f135] px-3 py-1 text-[11px] font-bold tracking-wide whitespace-nowrap text-black">
          {plan.badge}
        </span>
      )}

      <h3 className="font-[family-name:var(--font-manrope)] text-lg font-bold tracking-tight">{plan.name}</h3>
      <p className="text-muted-foreground mt-1.5 min-h-[2.75rem] text-sm leading-snug text-pretty">{plan.tagline}</p>

      {/* price: re-keyed so it fades in when the billing period or region changes */}
      <div className="mt-5 min-h-[5.5rem]">
        <div key={`${cycle}-${big}`} className="om-p-in">
          <span
            className={cn(
              "font-[family-name:var(--font-manrope)] leading-none font-bold tracking-tight tabular-nums",
              plan.kind === "custom" ? "text-4xl" : "text-[40px]"
            )}
          >
            {big}
          </span>
          <p className="text-muted-foreground mt-2 text-xs leading-snug">{sub}</p>
        </div>
      </div>

      <Link
        href={plan.cta.href}
        className={cn(
          "mt-5 inline-flex h-11 w-full items-center justify-center rounded-md px-4 font-[family-name:var(--font-manrope)] text-sm font-bold tracking-tight transition-colors",
          plan.highlighted
            ? "bg-[#c6f135] !text-black hover:bg-[#b8e32a]"
            : "border-foreground/15 hover:bg-foreground/[0.06] border"
        )}
      >
        {plan.cta.label}
      </Link>

      <div className="border-foreground/10 mt-6 border-t pt-5">
        {plan.featuresIntro && (
          <p className="text-muted-foreground mb-3 text-xs font-medium tracking-wide">{plan.featuresIntro}</p>
        )}
        <ul className="space-y-2.5 text-sm">
          {plan.features.map((f) => (
            <li key={f} className="flex items-start gap-2.5">
              <span
                className={cn(
                  "mt-px grid size-[18px] shrink-0 place-items-center rounded-full",
                  plan.highlighted ? "bg-[#c6f135] text-black" : "bg-[#c6f135]/30 text-foreground"
                )}
              >
                <Check className="size-3" strokeWidth={3} />
              </span>
              <span className="leading-snug">{f}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Section                                                            */
/* ------------------------------------------------------------------ */

/** Plans, prices and copy come from `@/lib/pricing` (INR); prices convert to the visitor's currency. */
export function Pricing({ geo }: { geo: Geo }) {
  const model = useMemo(() => buildPricing(geo), [geo])
  const [cycle, setCycle] = useState<BillingCycle>(PRICING.defaultCycle)
  const showToggle = PRICING.yearlyDiscount > 0
  const activeCycle: BillingCycle = showToggle ? cycle : "monthly"

  return (
    <section id="pricing" className="relative px-4 pt-8 pb-20 md:pb-28">
      <style>{`
        @keyframes om-p-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
        .om-p-in { animation: om-p-in .35s ease-out; }
        @media (prefers-reduced-motion: reduce) { .om-p-in { animation: none; } }
      `}</style>

      {/* Heading */}
      <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
        <span className="border-foreground/10 bg-card inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium shadow-sm">
          <Tag className="size-4" />
          {PRICING.eyebrow}
        </span>
        <h2 className="mt-5 font-[family-name:var(--font-manrope)] text-[32px] leading-[1.1] font-bold tracking-tight text-balance sm:text-5xl">
          {PRICING.title}
        </h2>
        <p className="text-muted-foreground mt-4 text-base leading-relaxed text-pretty md:text-lg">
          {PRICING.subtitle}
        </p>

        {showToggle && (
          <div className="mt-8">
            <CycleToggle value={cycle} onChange={setCycle} discountPct={model.discountPct} />
          </div>
        )}
      </div>

      {/* Plans: 1 column on phones, 2 on tablets, 4 on wide screens */}
      <div className="mx-auto mt-12 grid max-w-[1240px] items-stretch gap-4 pt-3 sm:mt-14 md:grid-cols-2 xl:grid-cols-4">
        {model.plans.map((p) => (
          <PlanCard key={p.id} plan={p} cycle={activeCycle} fmt={model.fmt} />
        ))}
      </div>

      <p className="text-muted-foreground mx-auto mt-8 max-w-2xl text-center text-xs leading-relaxed sm:text-sm">
        {PRICING.trialNote} Prices are shown before applicable {model.taxLabel}.
      </p>

      {/* FAQ */}
      <div className="mx-auto mt-16 max-w-3xl md:mt-24">
        <h3 className="text-center font-[family-name:var(--font-manrope)] text-2xl font-bold tracking-tight sm:text-3xl">
          {PRICING.faqTitle}
        </h3>

        <div className="border-foreground/10 bg-card/90 mt-8 divide-foreground/10 divide-y overflow-hidden rounded-2xl border">
          {model.faqs.map((f) => (
            <details key={f.q} className="group px-5 sm:px-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-left text-[15px] font-semibold marker:hidden [&::-webkit-details-marker]:hidden">
                {f.q}
                <ChevronDown className="text-muted-foreground size-4 shrink-0 transition-transform duration-200 group-open:rotate-180" />
              </summary>
              <p className="text-muted-foreground pb-5 text-sm leading-relaxed text-pretty">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}