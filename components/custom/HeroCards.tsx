"use client"

import { createContext, useContext, useMemo, useRef, useState } from "react"
import { ArrowUpRight, Check, Plus, Send } from "lucide-react"

import {
  buildHeroData,
  type HeroData,
  type Invoice,
  type Payable,
  type RangeKey,
  type Status,
} from "@/lib/hero-data"
import type { Geo } from "@/lib/geo"
import { cn } from "@/lib/utils"

/* ------------------------------------------------------------------ */
/*  Types + data (swap freely)                                         */
/* ------------------------------------------------------------------ */

type Filter = "all" | Status

/** Region-specific data (currency, names, tax, dates) is provided once at the top of the row. */
const HeroCtx = createContext<HeroData | null>(null)

function useHero() {
  const v = useContext(HeroCtx)
  if (!v) throw new Error("useHero must be used inside <HeroCards>")
  return v
}

const statusMeta: Record<Status, { label: string; dot: string }> = {
  paid: { label: "Paid", dot: "bg-[#c6f135]" },
  pending: { label: "Pending", dot: "bg-amber-400" },
  overdue: { label: "Overdue", dot: "bg-red-400" },
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const subtotalOf = (inv: Invoice) => inv.items.reduce((s, i) => s + i.qty * i.rate, 0)
const taxOf = (inv: Invoice) => Math.round(subtotalOf(inv) * inv.taxRate)
const totalOf = (inv: Invoice) => subtotalOf(inv) + taxOf(inv)
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)

const surface =
  "rounded-3xl border border-foreground/10 bg-card/90 backdrop-blur-md " +
  "shadow-[0_24px_60px_-32px_rgba(0,0,0,0.5)] dark:bg-neutral-900/70"

const limeBtn =
  "inline-flex items-center justify-center gap-1.5 rounded-full bg-[#c6f135] font-semibold text-black " +
  "transition-[background-color,transform] hover:bg-[#b8e32a] active:scale-[0.97]"

const outlineBtn =
  "inline-flex items-center justify-center gap-1.5 rounded-full border font-medium " +
  "transition-colors hover:bg-foreground/[0.06] disabled:pointer-events-none disabled:text-muted-foreground"

/* ------------------------------------------------------------------ */
/*  Small building blocks                                              */
/* ------------------------------------------------------------------ */

function Tabs<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T
  onChange: (v: T) => void
  options: { value: T; label: string }[]
  label: string
}) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className="bg-foreground/[0.06] flex max-w-full overflow-x-auto rounded-full p-0.5 text-[11px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          aria-selected={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-full px-2.5 py-1.5 font-medium whitespace-nowrap transition-colors sm:py-1",
            o.value === value ? "bg-[#c6f135] text-black" : "text-muted-foreground hover:text-foreground"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

/** Smooth line + area chart. Hover (or touch) to read a point; the peak is shown at rest. */
function Sparkline({ values, labels }: { values: number[]; labels: string[] }) {
  const { fmt } = useHero()
  const W = 380
  const H = 180
  const TOP = 34
  const BOT = 8
  const PAD = 6

  const [hover, setHover] = useState<number | null>(null)
  const max = Math.max(...values)
  const min = Math.min(...values)
  const active = hover ?? values.indexOf(max)

  const pts: [number, number][] = values.map((v, i) => [
    PAD + (i * (W - PAD * 2)) / (values.length - 1),
    H - BOT - ((v - min) / (max - min || 1)) * (H - BOT - TOP),
  ])

  const line = pts
    .map(([x, y], i) => {
      if (i === 0) return `M${x} ${y}`
      const [px, py] = pts[i - 1]
      const mx = (px + x) / 2
      return `C${mx} ${py} ${mx} ${y} ${x} ${y}`
    })
    .join(" ")
  const area = `${line} L${pts[pts.length - 1][0]} ${H} L${pts[0][0]} ${H} Z`
  const [ax, ay] = pts[active]

  function pick(e: React.PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect()
    const i = Math.round(((e.clientX - r.left) / r.width) * (values.length - 1))
    setHover(Math.min(values.length - 1, Math.max(0, i)))
  }

  return (
    <div className="mt-auto">
      <div
        className="relative"
        onPointerDown={pick}
        onPointerMove={pick}
        // mouse: reset when it leaves. touch: keep the tapped point until the next tap
        onPointerLeave={(e) => e.pointerType === "mouse" && setHover(null)}
      >
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full overflow-visible" role="img" aria-label="Revenue trend">
          <defs>
            <linearGradient id="om-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#c6f135" stopOpacity=".28" />
              <stop offset="1" stopColor="#c6f135" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={area} fill="url(#om-area)" />
          <path d={line} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" className="text-foreground" />
          <line x1={ax} x2={ax} y1={ay} y2={H} stroke="currentColor" strokeOpacity=".18" strokeDasharray="3 4" />
          <circle cx={ax} cy={ay} r="5" fill="#c6f135" style={{ stroke: "var(--background)", strokeWidth: 2.5 }} />
        </svg>

        <div
          className="bg-foreground text-background pointer-events-none absolute -translate-x-1/2 -translate-y-full rounded-lg px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap"
          style={{
            left: `clamp(64px, ${(ax / W) * 100}%, calc(100% - 64px))`,
            top: `calc(${(ay / H) * 100}% - 12px)`,
          }}
        >
          {labels[active]} · {fmt(values[active])}
        </div>
      </div>

      <div className="text-muted-foreground mt-2 flex justify-between text-[10px]">
        <span>{labels[0]}</span>
        <span>{labels[labels.length - 1]}</span>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Cards                                                              */
/* ------------------------------------------------------------------ */

function RevenueCard({ range, onRange }: { range: RangeKey; onRange: (r: RangeKey) => void }) {
  const { fmt, ranges } = useHero()
  const { values, labels, delta } = ranges[range]

  return (
    <div className={cn(surface, "flex h-[400px] w-full flex-col p-5")}>
      <div className="flex items-center justify-between">
        <h3 className="text-[15px] font-semibold tracking-tight">Revenue</h3>
        <Tabs
          label="Revenue range"
          value={range}
          onChange={onRange}
          options={(Object.keys(ranges) as RangeKey[]).map((k) => ({ value: k, label: k }))}
        />
      </div>

      <div className="mt-4 flex items-baseline gap-3">
        <span className="text-[34px] leading-none font-semibold tracking-tight tabular-nums">
          {fmt(sum(values))}
        </span>
        <span className="inline-flex items-center gap-0.5 text-xs font-medium text-emerald-500">
          <ArrowUpRight className="size-3.5" />
          {delta}
        </span>
      </div>
      <p className="text-muted-foreground mt-1 text-xs">vs previous period</p>

      <Sparkline key={range} values={values} labels={labels} />
    </div>
  )
}

function InvoicesCard({
  invoices,
  filter,
  onFilter,
  selectedId,
  onSelect,
  onNew,
}: {
  invoices: Invoice[]
  filter: Filter
  onFilter: (f: Filter) => void
  selectedId: string
  onSelect: (id: string) => void
  onNew: () => void
}) {
  const { fmt } = useHero()
  const rows = filter === "all" ? invoices : invoices.filter((i) => i.status === filter)

  return (
    <div className={cn(surface, "flex h-[400px] w-full flex-col p-5")}>
      <div className="flex items-center justify-between">
        <div className="flex items-baseline gap-2">
          <h3 className="text-[15px] font-semibold tracking-tight">Invoices</h3>
          <span className="text-muted-foreground text-xs tabular-nums">{invoices.length}</span>
        </div>
        <button onClick={onNew} className={cn(limeBtn, "h-8 px-3 text-xs")}>
          <Plus className="size-3.5" />
          New
        </button>
      </div>

      <div className="mt-3">
        <Tabs
          label="Filter invoices"
          value={filter}
          onChange={onFilter}
          options={[
            { value: "all", label: "All" },
            { value: "paid", label: "Paid" },
            { value: "pending", label: "Pending" },
            { value: "overdue", label: "Overdue" },
          ]}
        />
      </div>

      <ul className="-mx-2 mt-3 flex-1 space-y-0.5 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {rows.map((inv) => (
          <li key={inv.id}>
            <button
              onClick={() => onSelect(inv.id)}
              aria-pressed={inv.id === selectedId}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors",
                inv.id === selectedId ? "bg-foreground/[0.07]" : "hover:bg-foreground/[0.04]"
              )}
            >
              <span className={cn("size-2 shrink-0 rounded-full", statusMeta[inv.status].dot)} />
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block truncate text-[13px] font-medium">{inv.client}</span>
                <span className="text-muted-foreground font-[family-name:var(--font-dm-mono)] text-[10px]">
                  {inv.id}
                </span>
              </span>
              <span className="text-[13px] tabular-nums">{fmt(totalOf(inv))}</span>
            </button>
          </li>
        ))}
        {rows.length === 0 && (
          <li className="text-muted-foreground py-8 text-center text-xs">Nothing here</li>
        )}
      </ul>
    </div>
  )
}

function InvoiceCard({
  invoice,
  reminded,
  onSetPaid,
  onRemind,
}: {
  invoice: Invoice
  reminded: boolean
  onSetPaid: (id: string, paid: boolean) => void
  onRemind: (id: string) => void
}) {
  const { fmt, tax } = useHero()
  const meta = statusMeta[invoice.status]

  return (
    <div className={cn(surface, "flex h-[400px] w-full flex-col p-5")}>
      <div className="flex items-center justify-between">
        <span className="text-muted-foreground font-[family-name:var(--font-dm-mono)] text-[11px]">
          {invoice.id}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium">
          <span className={cn("size-1.5 rounded-full", meta.dot)} />
          {meta.label}
        </span>
      </div>

      <h3 className="mt-3 text-xl font-semibold tracking-tight">{invoice.client}</h3>
      <p className="text-muted-foreground text-xs">Due {invoice.due}</p>

      <ul className="mt-4 space-y-1.5 text-[13px]">
        {invoice.items.map((it) => (
          <li key={it.name} className="flex justify-between gap-3">
            <span className="text-muted-foreground">
              {it.name} × {it.qty}
            </span>
            <span className="tabular-nums">{fmt(it.qty * it.rate)}</span>
          </li>
        ))}
        <li className="text-muted-foreground flex justify-between">
          <span>{tax.text}</span>
          <span className="tabular-nums">{fmt(taxOf(invoice))}</span>
        </li>
      </ul>

      <div className="mt-3 flex items-end justify-between border-t pt-3">
        <span className="text-muted-foreground text-xs">Total</span>
        <span className="text-[28px] leading-none font-semibold tracking-tight tabular-nums">
          {fmt(totalOf(invoice))}
        </span>
      </div>

      <div className="mt-auto flex gap-2">
        {invoice.status === "paid" ? (
          <button onClick={() => onSetPaid(invoice.id, false)} className={cn(outlineBtn, "h-9 flex-1 text-xs")}>
            <Check className="size-3.5" />
            Paid · Undo
          </button>
        ) : (
          <>
            <button
              disabled={reminded}
              onClick={() => onRemind(invoice.id)}
              className={cn(outlineBtn, "h-9 flex-1 text-xs")}
            >
              {reminded ? <Check className="size-3.5" /> : <Send className="size-3.5" />}
              {reminded ? "Reminder sent" : "Remind"}
            </button>
            <button onClick={() => onSetPaid(invoice.id, true)} className={cn(limeBtn, "h-9 flex-1 text-xs")}>
              Mark paid
            </button>
          </>
        )}
      </div>
    </div>
  )
}

function ReceivablesCard({
  invoices,
  reminded,
  onRemindAll,
}: {
  invoices: Invoice[]
  reminded: Set<string>
  onRemindAll: () => void
}) {
  const { fmt } = useHero()
  const open = invoices.filter((i) => i.status !== "paid")
  const outstanding = sum(open.map(totalOf))
  const collected = sum(invoices.filter((i) => i.status === "paid").map(totalOf))
  const overdue = sum(invoices.filter((i) => i.status === "overdue").map(totalOf))
  const pct = collected + outstanding ? Math.round((collected / (collected + outstanding)) * 100) : 0
  const allReminded = open.length > 0 && open.every((i) => reminded.has(i.id))

  return (
    <div className={cn(surface, "flex h-[160px] w-full flex-col p-4")}>
      <div className="flex items-center justify-between">
        <span className="text-muted-foreground text-xs">Outstanding</span>
        <button
          disabled={open.length === 0 || allReminded}
          onClick={onRemindAll}
          className="inline-flex items-center gap-1 text-xs font-medium hover:underline disabled:pointer-events-none disabled:text-muted-foreground"
        >
          {open.length === 0 ? (
            "All settled"
          ) : allReminded ? (
            <>
              <Check className="size-3" />
              Reminded
            </>
          ) : (
            "Remind all"
          )}
        </button>
      </div>

      <span className="mt-1 text-[28px] leading-tight font-semibold tracking-tight tabular-nums">
        {fmt(outstanding)}
      </span>

      <div className="bg-foreground/10 mt-3 h-1.5 overflow-hidden rounded-full">
        <div
          className="h-full rounded-full bg-[#c6f135] transition-[width] duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="text-muted-foreground mt-auto flex flex-wrap justify-between gap-x-3 text-[11px]">
        <span>
          {open.length} open · {fmt(overdue)} overdue
        </span>
        <span>{pct}% collected</span>
      </div>
    </div>
  )
}

function PayablesCard({
  payables,
  onToggle,
}: {
  payables: Payable[]
  onToggle: (id: string) => void
}) {
  const { fmt } = useHero()
  const due = sum(payables.filter((p) => !p.paid).map((p) => p.amount))

  return (
    <div className={cn(surface, "h-[224px] w-full p-4")}>
      <div className="flex items-baseline justify-between">
        <h3 className="text-[15px] font-semibold tracking-tight">Payables</h3>
        <span className="text-muted-foreground text-xs tabular-nums">
          {due === 0 ? "All paid" : `${fmt(due)} due`}
        </span>
      </div>

      <ul className="mt-3 space-y-2">
        {payables.map((p) => (
          <li key={p.id}>
            <button
              onClick={() => onToggle(p.id)}
              aria-pressed={p.paid}
              className="hover:bg-foreground/[0.04] -mx-2 flex w-[calc(100%+1rem)] items-center gap-3 rounded-xl px-2 py-1.5 text-left transition-colors"
            >
              <span
                className={cn(
                  "grid size-5 shrink-0 place-items-center rounded-full border transition-colors",
                  p.paid && "border-transparent bg-[#c6f135] text-black"
                )}
              >
                {p.paid && <Check className="size-3" strokeWidth={3} />}
              </span>
              <span className="min-w-0 flex-1 leading-tight">
                <span className={cn("block truncate text-[13px] font-medium", p.paid && "text-muted-foreground line-through")}>
                  {p.name}
                </span>
                <span className="text-muted-foreground text-[10px]">{p.due}</span>
              </span>
              <span className={cn("text-[12px] tabular-nums", p.paid && "text-muted-foreground")}>
                {fmt(p.amount)}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Layout helper                                                      */
/* ------------------------------------------------------------------ */

/** A snap-point on phones; just a grid cell from `md` up. */
function Slide({ children }: { children: React.ReactNode }) {
  return <div className="w-[min(86vw,22rem)] shrink-0 snap-center md:w-auto md:min-w-0 md:shrink">{children}</div>
}

/* ------------------------------------------------------------------ */
/*  Wired-up row                                                       */
/* ------------------------------------------------------------------ */

/** Pass the visitor's `geo`; the whole row rebuilds (fresh data, fresh state) when the region changes. */
export function HeroCards({ geo }: { geo: Geo }) {
  return <HeroCardsInner key={`${geo.country}-${geo.currency}`} geo={geo} />
}

function HeroCardsInner({ geo }: { geo: Geo }) {
  const data = useMemo(() => buildHeroData(geo), [geo])

  const [invoices, setInvoices] = useState<Invoice[]>(data.invoices)
  const [selectedId, setSelectedId] = useState((data.invoices[1] ?? data.invoices[0]).id)
  const [filter, setFilter] = useState<Filter>("all")
  const [reminded, setReminded] = useState<Set<string>>(() => new Set())
  const [range, setRange] = useState<RangeKey>("7D")
  const [payables, setPayables] = useState<Payable[]>(data.payables)
  const nextNo = useRef(data.nextNo)

  const selected = invoices.find((i) => i.id === selectedId) ?? invoices[0]

  function addInvoice() {
    const n = nextNo.current++
    const k = n - data.nextNo
    const qty = 10 + ((k * 7) % 25)
    const inv: Invoice = {
      id: `${data.prefix}-${n}`,
      client: data.clientPool[k % data.clientPool.length],
      due: data.dueDates[k % data.dueDates.length],
      status: "pending",
      taxRate: data.tax.rate,
      items: [
        { name: "Fabric roll", qty, rate: data.rate(1000) },
        { name: "Packaging", qty: Math.ceil(qty / 2), rate: data.rate(800) },
      ],
    }
    setInvoices((prev) => [inv, ...prev])
    setSelectedId(inv.id)
    setFilter("all")
  }

  function setPaid(id: string, paid: boolean) {
    setInvoices((prev) =>
      prev.map((i) => (i.id === id ? { ...i, status: paid ? "paid" : "pending" } : i))
    )
  }

  function remind(id: string) {
    setReminded((prev) => new Set(prev).add(id))
  }

  function remindAll() {
    setReminded((prev) => {
      const next = new Set(prev)
      invoices.filter((i) => i.status !== "paid").forEach((i) => next.add(i.id))
      return next
    })
  }

  function togglePayable(id: string) {
    setPayables((prev) => prev.map((p) => (p.id === id ? { ...p, paid: !p.paid } : p)))
  }

  return (
    <HeroCtx.Provider value={data}>
      <div
        role="group"
        aria-label="Interactive product preview"
        className={cn(
          "mx-auto max-w-[1400px]",
          // phones: swipeable row, next card peeks in
          "flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pt-1 pb-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          // tablets / small laptops: 2 x 2 grid
          "md:grid md:grid-cols-2 md:gap-5 md:snap-none md:overflow-visible md:px-0 md:pt-0 md:pb-0",
          // wide screens: one row
          "xl:grid-cols-[1.12fr_1fr_0.88fr_0.8fr] xl:items-end"
        )}
      >
        <Slide>
          <RevenueCard range={range} onRange={setRange} />
        </Slide>

        <Slide>
          <InvoicesCard
            invoices={invoices}
            filter={filter}
            onFilter={setFilter}
            selectedId={selected.id}
            onSelect={setSelectedId}
            onNew={addInvoice}
          />
        </Slide>

        <Slide>
          <InvoiceCard
            invoice={selected}
            reminded={reminded.has(selected.id)}
            onSetPaid={setPaid}
            onRemind={remind}
          />
        </Slide>

        <Slide>
          {/* 160 + 16 + 224 = 400px, same height as its neighbours */}
          <div className="flex flex-col gap-4">
            <ReceivablesCard invoices={invoices} reminded={reminded} onRemindAll={remindAll} />
            <PayablesCard payables={payables} onToggle={togglePayable} />
          </div>
        </Slide>
      </div>
    </HeroCtx.Provider>
  )
}