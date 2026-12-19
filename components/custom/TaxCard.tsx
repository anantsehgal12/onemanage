"use client"

import { useMemo, useState } from "react"
import { Percent, Receipt } from "lucide-react"

import { FeatureCard } from "@/components/custom/FeatureCard"
import type { Geo } from "@/lib/geo"
import { buildHeroData } from "@/lib/hero-data"
import { cn } from "@/lib/utils"

/** GST slabs in India (percent). */
const GST_SLABS = [5, 12, 18, 28]

const pctText = (n: number) => `${+n.toFixed(1)}%`

/**
 * India → a "GST" card where you can flip through the slabs and see the CGST/SGST split.
 * Everywhere else → a "Taxes" card using that region's own label and rate (VAT, Sales tax, GST…).
 * Amounts use the same currency + scale as the hero cards.
 */
export function TaxCard({ geo, className }: { geo: Geo; className?: string }) {
  const data = useMemo(() => buildHeroData(geo), [geo])
  const isIndia = geo.country === "IN"

  const [slab, setSlab] = useState(5)

  const base = data.rate(10000)
  const { fmt } = data

  // India: split the chosen slab into CGST + SGST. Elsewhere: a single line at the local rate.
  const half = Math.round((base * slab) / 200)
  const tax = Math.round(base * data.tax.rate)
  const total = isIndia ? base + half * 2 : base + tax

  const visual = (
    <div className="flex h-full flex-col justify-center gap-4 p-4 text-[13px]">
      {isIndia ? (
        <div role="group" aria-label="GST slab" className="flex flex-wrap gap-1.5">
          {GST_SLABS.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={s === slab}
              onClick={() => setSlab(s)}
              className={cn(
                "rounded-full px-2.5 py-1.5 text-[11px] font-medium transition-colors sm:py-1",
                s === slab
                  ? "bg-[#c6f135] text-black"
                  : "bg-foreground/[0.06] text-muted-foreground hover:text-foreground"
              )}
            >
              {s}%
            </button>
          ))}
        </div>
      ) : (
        <span className="bg-foreground/[0.06] text-muted-foreground inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium">
          <span className="size-1.5 rounded-full bg-[#c6f135]" />
          Applied automatically
        </span>
      )}

      <dl className="space-y-1.5 tabular-nums">
        <Line k="Subtotal" v={fmt(base)} muted />
        {isIndia ? (
          <>
            <Line k={`CGST ${pctText(slab / 2)}`} v={fmt(half)} muted />
            <Line k={`SGST ${pctText(slab / 2)}`} v={fmt(half)} muted />
          </>
        ) : (
          <Line k={data.tax.text} v={fmt(tax)} muted />
        )}
        <div className="border-foreground/10 flex items-baseline justify-between border-t pt-2.5">
          <dt className="text-muted-foreground text-xs">Total</dt>
          <dd className="text-lg leading-none font-semibold tracking-tight">{fmt(total)}</dd>
        </div>
      </dl>
    </div>
  )

  return (
    <FeatureCard
      className={className}
      icon={isIndia ? <Percent className="size-3.5" /> : <Receipt className="size-3.5" />}
      label={isIndia ? "GST" : "Taxes"}
      title={isIndia ? "GST, handled end to end" : "Taxes, calculated for you"}
      description={
        isIndia
          ? "GSTIN-ready invoices with CGST and SGST worked out for you at every slab."
          : `${data.tax.label} applied to every invoice automatically, with clean summaries ready for filing.`
      }
      visual={visual}
    />
  )
}

function Line({ k, v, muted }: { k: string; v: string; muted?: boolean }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className={cn(muted && "text-muted-foreground")}>{k}</dt>
      <dd>{v}</dd>
    </div>
  )
}