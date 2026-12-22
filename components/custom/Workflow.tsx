import { Fragment } from "react"
import {
  Clock,
  FileText,
  Globe,
  Layers,
  Package,
  Percent,
  Receipt,
  RefreshCw,
  TrendingUp,
  Wallet,
  WorkflowIcon,
  type LucideIcon,
} from "lucide-react"

import Image from "next/image"

import logo from "@/assets/logo.png"
import type { Geo } from "@/lib/geo"

/* ------------------------------------------------------------------ */
/*  Geometry (desktop diagram is drawn in a 1000 x 470 box and scaled) */
/* ------------------------------------------------------------------ */

const W = 1000
const H = 470
const TILE = 76 // tile size in box units
const HUB = 84

type Mod = { label: string; Icon: LucideIcon; x: number; y: number }

// Left column, top → bottom. The right column is the mirror image (x → W - x).
const LEFT_POS = [
  { x: 110, y: 70 },
  { x: 195, y: 230 },
  { x: 110, y: 390 },
]

// Paths run tile → hub. Top/bottom branches meet in a bracket at x=390; the middle one goes straight in.
const PATHS = {
  top: "M148 70 H236 Q250 70 250 84 V156 Q250 170 264 170 H376 Q390 170 390 184 V230",
  mid: "M233 230 H460",
  bot: "M148 390 H236 Q250 390 250 376 V304 Q250 290 264 290 H376 Q390 290 390 276 V230",
}
// the travelling dots carry on from the bracket into the hub
const DOT_PATHS = [PATHS.top + " H460", PATHS.mid, PATHS.bot + " H460"]

/* ------------------------------------------------------------------ */
/*  Pieces                                                             */
/* ------------------------------------------------------------------ */

const tileSurface =
  "border-foreground/10 bg-card grid place-items-center border " +
  "shadow-[0_10px_28px_-12px_rgba(15,23,42,0.28)] dark:shadow-[0_10px_28px_-12px_rgba(0,0,0,0.7)]"

/** oneManage logo. Scales with the tile instead of using a fixed pixel size. */
function Mark() {
  return (
    <div className="relative size-4/4 rounded-xl border border-[#c6f135]">
      <Image src={logo} alt="" fill sizes="(min-width: 768px) 64px, 56px" className="object-fill rounded-xl" />
    </div>
  )
}

function Hub({ className }: { className?: string }) {
  // the pulse lives on an outer wrapper so it doesn't override the tile's own drop shadow
  return (
    <div className={`om-w-hub w-full rounded-[24%] ${className ?? ""}`}>
      <div
        className={`${tileSurface} aspect-square w-full rounded-[24%] p-[11%]`}
        role="img"
        aria-label="oneManage"
      >
        <div className="bg-foreground grid size-full place-items-center rounded-[20%]">
          <Mark />
        </div>
      </div>
    </div>
  )
}

function ModuleTile({ mod, labelClass }: { mod: Pick<Mod, "label" | "Icon">; labelClass: string }) {
  return (
    <div
      className={`${tileSurface} relative aspect-square w-full rounded-[22%] transition-all duration-300 hover:-translate-y-1 hover:border-[#c6f135]`}
    >
      <mod.Icon className="text-foreground size-[44%]" strokeWidth={1.6} />
      <span
        className={`absolute top-full left-1/2 -translate-x-1/2 font-[family-name:var(--font-manrope)] font-semibold whitespace-nowrap ${labelClass}`}
      >
        {mod.label}
      </span>
    </div>
  )
}

/** Dashed spokes + travelling dots for one side. The right side reuses it, mirrored. */
function Spokes() {
  return (
    <>
      <g fill="none" stroke="currentColor" strokeOpacity=".42" strokeWidth="1.25" strokeLinecap="round">
        {Object.values(PATHS).map((d) => (
          <path key={d} d={d} className="om-w-flow" vectorEffect="non-scaling-stroke" />
        ))}
      </g>
      {DOT_PATHS.map((d, i) => (
        <g key={d} className="om-w-dot">
          <circle r="7" fill="#c6f135" fillOpacity=".28" />
          <circle r="3.2" fill="#c6f135" stroke="#5f7d0a" strokeOpacity=".55" strokeWidth=".8" />
          <animateMotion dur="3.4s" begin={`${i * 0.55}s`} repeatCount="indefinite" path={d} />
        </g>
      ))}
    </>
  )
}

/* ------------------------------------------------------------------ */
/*  Section                                                            */
/* ------------------------------------------------------------------ */

export function Workflow({ geo }: { geo: Geo }) {
  const isIndia = geo.country === "IN"

  const left: Mod[] = [
    { label: "Invoices", Icon: FileText, ...LEFT_POS[0] },
    { label: "Expenses", Icon: Receipt, ...LEFT_POS[1] },
    { label: "Payroll", Icon: Wallet, ...LEFT_POS[2] },
  ]
  const right: Mod[] = [
    { label: "Inventory", Icon: Package, x: W - LEFT_POS[0].x, y: LEFT_POS[0].y },
    { label: isIndia ? "GST" : "Taxes", Icon: Percent, x: W - LEFT_POS[1].x, y: LEFT_POS[1].y },
    { label: "Reports", Icon: TrendingUp, x: W - LEFT_POS[2].x, y: LEFT_POS[2].y },
  ]

  const strip = [
    { Icon: RefreshCw, label: "Automated billing" },
    { Icon: Clock, label: "Books that are always current" },
    { Icon: Globe, label: isIndia ? "GST-ready by default" : "Local tax rules built in" },
  ]

  return (
    <section id="workflow" className="relative dark:bg-black/60 max-w-[1500px] mx-auto rounded-4xl px-4 pt-8 pb-20 md:pb-28">
      <style>{`
        @keyframes om-w-flow { to { stroke-dashoffset: -9; } }
        .om-w-flow { stroke-dasharray: 4 5; animation: om-w-flow .9s linear infinite; }
        @keyframes om-w-pulse {
          0% { box-shadow: 0 0 0 0 rgba(198,241,53,.55); }
          70%, 100% { box-shadow: 0 0 0 22px rgba(198,241,53,0); }
        }
        .om-w-hub { animation: om-w-pulse 2.8s ease-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .om-w-flow, .om-w-hub { animation: none; }
          .om-w-dot { display: none; }
        }
      `}</style>

      {/* Heading */}
      <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
        <span className="border-foreground/10 bg-card inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium shadow-sm">
          <WorkflowIcon className='size-4' />
          Workflow
        </span>
        <h2 className="mt-5 font-[family-name:var(--font-manrope)] text-[32px] leading-[1.1] font-bold tracking-tight text-balance sm:text-5xl">
          Run the whole business from one place
        </h2>
        <p className="text-muted-foreground mt-4 text-base leading-relaxed text-pretty md:text-lg">
          Billing, expenses, payroll, stock and tax all live in one workspace, so every number is already reconciled.
          No exports, no re-keying, no month-end scramble.
        </p>
      </div>

      {/* Desktop / tablet: hub and spokes, scaled from one coordinate box */}
      <div
        className="relative mx-auto mt-14 hidden w-full max-w-[1100px] md:block"
        style={{ aspectRatio: `${W} / ${H}` }}
      >
        <svg viewBox={`0 0 ${W} ${H}`} className="text-foreground absolute inset-0 size-full" fill="none" aria-hidden>
          <Spokes />
          <g transform={`translate(${W} 0) scale(-1 1)`}>
            <Spokes />
          </g>
        </svg>

        {[...left, ...right].map((m) => (
          <div
            key={m.label}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${(m.x / W) * 100}%`, top: `${(m.y / H) * 100}%`, width: `${(TILE / W) * 100}%` }}
          >
            <ModuleTile mod={m} labelClass="mt-3 text-[clamp(11px,1.3vw,14px)] text-foreground/80" />
          </div>
        ))}

        <div
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: "50%", top: `${(230 / H) * 100}%`, width: `${(HUB / W) * 100}%` }}
        >
          <Hub />
        </div>
      </div>

      {/* Phones: hub on top, modules in a grid below */}
      <div className="mx-auto mt-10 flex max-w-sm flex-col items-center md:hidden">
        <div className="w-20">
          <Hub />
        </div>
        <span aria-hidden className="border-foreground/30 h-8 border-l border-dashed" />
        <div className="grid w-full grid-cols-3 gap-x-4 gap-y-9">
          {[...left, ...right].map((m) => (
            <div key={m.label} className="mx-auto w-full max-w-[84px]">
              <ModuleTile mod={m} labelClass="mt-2.5 text-xs text-foreground/80" />
            </div>
          ))}
        </div>
      </div>

      {/* Strip of benefits */}
      <div className="mx-auto mt-16 flex max-w-[1100px] flex-col items-center gap-3 md:mt-20 md:flex-row md:gap-0">
        <Rule />
        {strip.map(({ Icon, label }) => (
          <Fragment key={label}>
            <span className="inline-flex flex-none items-center gap-2.5 text-sm font-medium md:text-[15px]">
              <Icon className="text-foreground/70 size-4" />
              {label}
            </span>
            <Rule />
          </Fragment>
        ))}
      </div>
    </section>
  )
}

/** Dashed line between strip items (desktop only). */
function Rule() {
  return <span aria-hidden className="border-foreground/30 mx-5 hidden h-px min-w-6 flex-1 border-t border-dashed md:block" />
}