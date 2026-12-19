import type { CSSProperties } from "react"
import { Plug, Route, ShieldCheck, Users } from "lucide-react"

import { FeatureCard } from "@/components/custom/FeatureCard"
import { TaxCard } from "@/components/custom/TaxCard"
import type { Geo } from "@/lib/geo"

/* ------------------------------------------------------------------ */
/*  Visuals                                                            */
/* ------------------------------------------------------------------ */

/** Tiny bar-chart glyph for the label chip (keeps us independent of the lucide version). */
function BarsIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={className} aria-hidden>
      <path d="M6 20v-6M12 20V6M18 20v-9" />
    </svg>
  )
}

function AnalyticsVisual() {
  const heights = [36, 58, 40, 76, 64, 88, 72]
  const lift = [18, 22, 12, 24, 10, 22, 16] // how far the line floats above each bar
  const W = 260
  const H = 150
  const base = 134
  const bw = 20
  const gap = 14
  const x0 = (W - (heights.length * bw + (heights.length - 1) * gap)) / 2

  const bars = heights.map((h, i) => ({ x: x0 + i * (bw + gap), y: base - h, h }))
  const pts = bars.map((b, i) => [b.x + bw / 2, b.y - lift[i]] as const)
  const [lx, ly] = pts[pts.length - 1]

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="text-foreground absolute inset-0 h-full w-full p-3" role="img" aria-label="Bar and line chart trending up">
      {[34, 76, 118].map((y) => (
        <line key={y} x1="8" x2={W - 8} y1={y} y2={y} stroke="currentColor" strokeOpacity=".14" strokeDasharray="2 5" />
      ))}
      {bars.map((b) => (
        <rect key={b.x} x={b.x} y={b.y} width={bw} height={b.h} rx="3" fill="currentColor" fillOpacity=".16" />
      ))}
      <polyline
        points={pts.map((p) => p.join(",")).join(" ")}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {pts.slice(0, -1).map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="3" fill="currentColor" />
      ))}
      <circle cx={lx} cy={ly} r="4" fill="#c6f135" className="om-f-ping" opacity=".5" />
      <circle cx={lx} cy={ly} r="4" fill="#c6f135" />
    </svg>
  )
}

function AutomationVisual() {
  return (
    <svg viewBox="0 0 260 150" className="text-foreground absolute inset-0 h-full w-full p-3" role="img" aria-label="Workflow routing one input to two steps and one output">
      <g stroke="currentColor" strokeOpacity=".4" strokeWidth="2" strokeLinecap="round" fill="none" className="om-f-flow">
        <path d="M56 75H130" />
        <path d="M130 62V88" />
        <path d="M130 75H202" />
      </g>
      <g fill="currentColor" fillOpacity=".26">
        <circle cx="44" cy="75" r="12" />
        <circle cx="130" cy="48" r="12" />
        <circle cx="130" cy="102" r="12" />
      </g>
      <circle cx="214" cy="75" r="12" fill="#c6f135" />
    </svg>
  )
}

function SecurityVisual() {
  return (
    <svg viewBox="0 0 260 150" className="text-foreground absolute inset-0 h-full w-full p-3" role="img" aria-label="Shield with a check mark">
      <g className="origin-center transition-transform duration-500 group-hover:scale-105" style={{ transformBox: "fill-box" }}>
        <path
          d="M130 22 L168 36 V76 C168 101 152 119 130 130 C108 119 92 101 92 76 V36 Z"
          fill="currentColor"
          fillOpacity=".07"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path d="M113 76 L125 88 L148 61" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  )
}

const PRESENCE: { initials: string; x: number; y: number; dx: number; dy: number; dur: number; delay: number }[] = [
  { initials: "AS", x: 16, y: 16, dx: 10, dy: -6, dur: 7, delay: 0 },
  { initials: "JL", x: 62, y: 49, dx: -8, dy: 8, dur: 8, delay: -2 },
  { initials: "MK", x: 28, y: 75, dx: 8, dy: 6, dur: 9, delay: -4 },
]

function CollaborationVisual() {
  return (
    <div
      aria-hidden
      className="absolute inset-0"
      style={{
        backgroundImage: "radial-gradient(color-mix(in oklab, var(--foreground) 22%, transparent) 1px, transparent 1.5px)",
        backgroundSize: "14px 14px",
      }}
    >
      {PRESENCE.map((p) => (
        <div key={p.initials} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${p.x}%`, top: `${p.y}%` }}>
          <div
            className="om-f-float flex items-center gap-1"
            style={
              {
                "--dx": `${p.dx}px`,
                "--dy": `${p.dy}px`,
                animationDuration: `${p.dur}s`,
                animationDelay: `${p.delay}s`,
              } as CSSProperties
            }
          >
            <span className="bg-foreground text-background grid size-[26px] place-items-center rounded-full text-[10px] font-semibold shadow-sm">
              {p.initials}
            </span>
            <svg width="12" height="12" viewBox="0 0 12 12" className="text-foreground/80 -mt-3">
              <path d="M1 1l9 3.5-3.6 1.4L5 9.5z" fill="currentColor" />
            </svg>
          </div>
        </div>
      ))}
    </div>
  )
}

const TOOLS = [
  { k: "G", name: "GitHub" },
  { k: "S", name: "Slack" },
  { k: "F", name: "Figma" },
  { k: "L", name: "Linear" },
  { k: "N", name: "Notion" },
]

function IntegrationsVisual() {
  return (
    <div className="flex h-full min-h-40 items-center justify-center gap-2.5 p-4 sm:gap-3">
      {TOOLS.map((t, i) => (
        <span
          key={t.k}
          title={t.name}
          aria-label={t.name}
          data-on={i === 2 ? "" : undefined}
          className="om-f-tile border-foreground/10 bg-foreground/[0.06] text-muted-foreground grid size-10 place-items-center rounded-lg border font-[family-name:var(--font-manrope)] text-sm font-semibold"
          style={{ animationDelay: `${i * 1.2}s` }}
        >
          {t.k}
        </span>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Section                                                            */
/* ------------------------------------------------------------------ */

/**
 * Bento grid. 1 column on phones, 2 on tablets, 3 on desktop.
 * The last tile is region-aware: "GST" for India, "Taxes" (VAT, Sales tax…) everywhere else.
 */
export function Features({ geo }: { geo: Geo }) {
  return (
    <section id="product" className="relative px-3 pt-16 pb-16 md:px-4 md:pb-24">
      <style>{`
        @keyframes om-f-flow { to { stroke-dashoffset: -20; } }
        .om-f-flow path { stroke-dasharray: 4 6; animation: om-f-flow 1.2s linear infinite; }

        @keyframes om-f-float { 0%,100% { transform: translate(0,0); } 50% { transform: translate(var(--dx,8px), var(--dy,-6px)); } }
        .om-f-float { animation: om-f-float 8s ease-in-out infinite; }

        @keyframes om-f-tile {
          0% { transform: scale(1); }
          3%, 17% { background-color: #c6f135; color: #000; border-color: transparent; transform: scale(1.08); }
          20%, 100% { transform: scale(1); }
        }
        .om-f-tile { animation: om-f-tile 6s ease-in-out infinite; }

        @keyframes om-f-ping { 0% { transform: scale(1); opacity: .5; } 100% { transform: scale(2.6); opacity: 0; } }
        .om-f-ping { transform-box: fill-box; transform-origin: center; animation: om-f-ping 2.2s ease-out infinite; }

        @media (prefers-reduced-motion: reduce) {
          .om-f-flow path, .om-f-float, .om-f-tile, .om-f-ping { animation: none; }
          .om-f-tile[data-on] { background-color: #c6f135; color: #000; border-color: transparent; }
        }
      `}</style>
      <div className="bg-background mx-auto max-w-[1500px] rounded-3xl border border-[#c6f135] p-4 sm:rounded-4xl sm:p-6 lg:p-8 dark:bg-black/70">
        <div className="mx-auto max-w-3xl space-y-3 pt-2 pb-8 text-center sm:space-y-4 sm:pt-4 sm:pb-12 lg:pb-14">
          <h2 className="font-[family-name:var(--font-manrope)] text-[28px] leading-[1.1] font-bold tracking-tight text-balance sm:text-4xl lg:text-5xl">
            Everything you need at one place.
          </h2>
          <p className="text-muted-foreground mx-auto max-w-2xl text-sm leading-relaxed font-medium text-pretty sm:text-base lg:text-lg">
            Everything you and your team needs, at one place. Provide your <br className="hidden md:block" />
            clients with the quickest and most professional service with{" "}
            <span className="text-foreground font-extrabold">one</span>
            <span className="font-extrabold text-[#c6f135]">Manage.</span>
          </p>
        </div>

      <div className="grid gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-3">
        <FeatureCard
          layout="row"
          className="md:col-span-2 lg:col-span-2"
          icon={<BarsIcon className="size-3.5" />}
          label="Analytics"
          title="See what's actually working"
          description="Real-time dashboards turn raw activity into the few numbers that actually matter."
          visual={<AnalyticsVisual />}
        />

        {/* spans two rows on desktop */}
        <FeatureCard
          className="md:col-span-2 lg:col-span-1 lg:row-span-2"
          visualClassName="min-h-56 flex-1"
          icon={<Users className="size-3.5" />}
          label="Collaboration"
          title="Work together, live"
          description="Shared presence and instant updates so everyone sees the same picture, the moment it changes."
          visual={<CollaborationVisual />}
        />

        <FeatureCard
          icon={<Route className="size-3.5" />}
          label="Automation"
          title="Automate the busywork"
          description="Route, assign, and update with no manual steps."
          visual={<AutomationVisual />}
        />

        <FeatureCard
          icon={<ShieldCheck className="size-3.5" />}
          label="Security"
          title="Secure by default"
          description="SSO, audit logs, and granular permissions built in."
          visual={<SecurityVisual />}
        />

        <FeatureCard
          layout="row"
          className="md:col-span-2 lg:col-span-2"
          icon={<Plug className="size-3.5" />}
          label="Integrations"
          title="Connects to the tools you already use"
          description="Sync issues, deploys, and conversations across your stack so nothing falls through the cracks."
          visual={<IntegrationsVisual />}
        />

        {/* GST for India, Taxes everywhere else */}
        <TaxCard geo={geo} className="md:col-span-2 lg:col-span-1" />

      </div>
      </div>
    </section>
  )
}