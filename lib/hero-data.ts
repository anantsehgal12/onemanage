// Plain data + helpers (no server-only imports): safe to use from client components.
// Everything here is ILLUSTRATIVE demo data: amounts are scaled to feel natural in each
// currency (not live FX rates) and tax rates are typical headline rates.

import type { Geo } from "@/lib/geo"

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export type Status = "paid" | "pending" | "overdue"
export type RangeKey = "7D" | "30D" | "90D"
export type Item = { name: string; qty: number; rate: number }
export type Invoice = {
  id: string
  client: string
  due: string
  status: Status
  /** e.g. 0.2 for 20% */
  taxRate: number
  items: Item[]
}
export type Payable = { id: string; name: string; due: string; amount: number; paid: boolean }
export type RangeData = { labels: string[]; values: number[]; delta: string }

export type HeroData = {
  /** money formatter: locale grouping + the region's currency symbol */
  fmt: (n: number) => string
  /** converts a base (INR) price into this region's currency, rounded to a tidy number */
  rate: (baseInr: number) => number
  tax: { label: string; rate: number; text: string }
  invoices: Invoice[]
  payables: Payable[]
  ranges: Record<RangeKey, RangeData>
  /** used when "New" is pressed */
  clientPool: string[]
  dueDates: string[]
  prefix: string
  /** number the next "New" invoice gets */
  nextNo: number
}

/* ------------------------------------------------------------------ */
/*  Names per market                                                   */
/* ------------------------------------------------------------------ */

type Pack = {
  /** invoice id prefix */
  prefix: string
  /** first 5 = seeded invoices, next 6 = pool for "New" */
  clients: string[]
  /** [supplier, payroll, rent] */
  payables: [string, string, string]
}

const PACKS: Record<string, Pack> = {
  in: {
    prefix: "INV",
    clients: ["Acme Traders", "Sharma & Co", "Verma Textiles", "Kapoor Retail", "Singh Foods",
      "Gupta Exports", "Mehta Traders", "Rao & Sons", "Iyer Textiles", "Khan Enterprises", "Bose Retail"],
    payables: ["Supplier payout", "Payroll", "Warehouse rent"],
  },
  us: {
    prefix: "INV",
    clients: ["Northwind Supply Co", "Miller & Sons", "Harbor Textiles", "Brightline Retail", "Lone Star Foods",
      "Evergreen Exports", "Hudson & Co", "Cascade Goods", "Ridgeway Trading", "Summit Retail", "Patel Wholesale"],
    payables: ["Supplier payout", "Payroll", "Warehouse lease"],
  },
  gb: {
    prefix: "INV",
    clients: ["Ashford Traders", "Hughes & Co", "Pennine Textiles", "Kensington Retail", "Thames Foods",
      "Lancaster Exports", "Wessex Trading", "Clarke & Sons", "Mercia Textiles", "Albion Supplies", "Cromwell Retail"],
    payables: ["Supplier payout", "PAYE & NI", "Warehouse rent"],
  },
  au: {
    prefix: "INV",
    clients: ["Southern Cross Traders", "Murray & Co", "Coastal Textiles", "Outback Retail", "Harbourside Foods",
      "Wattle Exports", "Bondi Trading", "Campbell & Sons", "Tasman Textiles", "Reef Wholesale", "Flinders Retail"],
    payables: ["Supplier payout", "Payroll & super", "Warehouse rent"],
  },
  gulf: {
    prefix: "INV",
    clients: ["Al Noor Trading", "Al Mansour & Co", "Gulf Textiles LLC", "Falcon Retail", "Desert Rose Foods",
      "Al Rashid Exports", "Marina Trading", "Oasis Wholesale", "Pearl Gulf Retail", "Al Amiri & Sons", "Al Sayegh Traders"],
    payables: ["Supplier payout", "Payroll (WPS)", "Warehouse rent"],
  },
  de: {
    prefix: "RE",
    clients: ["Müller Handels GmbH", "Schneider & Söhne", "Weber Textil AG", "Fischer Einzelhandel", "Bauer Lebensmittel",
      "Hoffmann Export", "Wagner Trading", "Becker & Co", "Schulz Textilien", "Koch Großhandel", "Richter Retail"],
    payables: ["Supplier payout", "Payroll", "Warehouse rent"],
  },
  fr: {
    prefix: "FAC",
    clients: ["Maison Dubois", "Martin & Fils", "Lefèvre Textiles", "Moreau Distribution", "Laurent Alimentation",
      "Girard Export", "Bernard & Cie", "Petit Négoce", "Roux Textiles", "Fournier Retail", "Mercier SAS"],
    payables: ["Supplier payout", "Payroll", "Warehouse rent"],
  },
  es: {
    prefix: "FAC",
    clients: ["Distribuciones García", "López e Hijos", "Textiles Navarro", "Comercial Ruiz", "Alimentos Serrano",
      "Exportaciones Molina", "Ortega y Cía", "Iberia Trading", "Textiles Vidal", "Suministros Marín", "Romero Retail"],
    payables: ["Supplier payout", "Payroll", "Warehouse rent"],
  },
  it: {
    prefix: "FT",
    clients: ["Rossi Commerciale", "Bianchi & Figli", "Tessile Romano", "Ferrari Distribuzione", "Alimentari Conti",
      "Esposito Export", "Greco Trading", "Marino & C.", "Tessile Lombardi", "Costa Ingrosso", "Ricci Retail"],
    payables: ["Supplier payout", "Payroll", "Warehouse rent"],
  },
  pt: {
    prefix: "NF",
    clients: ["Comercial Silva", "Santos & Filhos", "Têxtil Oliveira", "Varejo Costa", "Alimentos Pereira",
      "Exportadora Souza", "Almeida Trading", "Rocha & Cia", "Têxtil Carvalho", "Ribeiro Atacado", "Moura Retail"],
    payables: ["Supplier payout", "Payroll", "Warehouse rent"],
  },
  jp: {
    prefix: "INV",
    clients: ["Yamada Shoji", "Tanaka & Co", "Sato Textiles", "Suzuki Retail", "Takahashi Foods",
      "Ito Exports", "Watanabe Trading", "Nakamura & Sons", "Kobayashi Textiles", "Kato Wholesale", "Yoshida Retail"],
    payables: ["Supplier payout", "Payroll", "Warehouse rent"],
  },
  sg: {
    prefix: "INV",
    clients: ["Tan & Co", "Lim Trading Pte", "Merlion Textiles", "Orchard Retail", "Kampong Foods",
      "Ong Exports", "Chua & Sons", "Lee Wholesale Pte", "Ang Textiles", "Harbourfront Trading", "Teo Retail"],
    payables: ["Supplier payout", "Payroll & CPF", "Warehouse rent"],
  },
  global: {
    prefix: "INV",
    clients: ["Meridian Traders", "Atlas & Co", "Northstar Textiles", "Pacific Retail", "Orion Foods",
      "Summit Exports", "Harbor Trading", "Crescent & Sons", "Vertex Textiles", "Bluewave Wholesale", "Landmark Retail"],
    payables: ["Supplier payout", "Payroll", "Warehouse rent"],
  },
}

const PACK_OF: Record<string, keyof typeof PACKS> = {
  IN: "in",
  US: "us", CA: "us",
  GB: "gb", IE: "gb",
  AU: "au", NZ: "au",
  AE: "gulf", SA: "gulf", QA: "gulf",
  DE: "de", AT: "de", CH: "de", LU: "de",
  FR: "fr", BE: "fr",
  ES: "es", MX: "es", AR: "es", CL: "es", CO: "es",
  IT: "it",
  BR: "pt", PT: "pt",
  JP: "jp",
  SG: "sg",
}

/* ------------------------------------------------------------------ */
/*  Tax + currency scale + calendar                                    */
/* ------------------------------------------------------------------ */

const TAX: Record<string, [label: string, rate: number]> = {
  IN: ["GST", 5], US: ["Sales tax", 7], CA: ["HST", 13], MX: ["VAT", 16], BR: ["ICMS", 18],
  AR: ["VAT", 21], CL: ["VAT", 19], CO: ["VAT", 19],
  GB: ["VAT", 20], IE: ["VAT", 23], DE: ["VAT", 19], FR: ["VAT", 20], ES: ["VAT", 21], IT: ["VAT", 22],
  NL: ["VAT", 21], BE: ["VAT", 21], AT: ["VAT", 20], PT: ["VAT", 23], FI: ["VAT", 25.5], GR: ["VAT", 24],
  LU: ["VAT", 17], SK: ["VAT", 23], SI: ["VAT", 22], EE: ["VAT", 24], LV: ["VAT", 21], LT: ["VAT", 21],
  MT: ["VAT", 18], CY: ["VAT", 19], HR: ["VAT", 25], CH: ["VAT", 8.1], SE: ["VAT", 25], NO: ["VAT", 25],
  DK: ["VAT", 25], PL: ["VAT", 23], CZ: ["VAT", 21], TR: ["VAT", 20],
  AU: ["GST", 10], NZ: ["GST", 15], SG: ["GST", 9], JP: ["Consumption tax", 10], CN: ["VAT", 13],
  KR: ["VAT", 10], ID: ["VAT", 11], TH: ["VAT", 7], PH: ["VAT", 12], VN: ["VAT", 10],
  PK: ["GST", 18], BD: ["VAT", 15], AE: ["VAT", 5], SA: ["VAT", 15], IL: ["VAT", 18],
  ZA: ["VAT", 15], NG: ["VAT", 7.5], KE: ["VAT", 16], EG: ["VAT", 14],
}
const DEFAULT_TAX: [string, number] = ["Tax", 10]

export function taxLabelFor(country: string): string {
  return (TAX[country.toUpperCase()] ?? DEFAULT_TAX)[0]
}

/**
 * Local currency units per ₹1 of base demo amount. Not an FX rate: richer markets are lifted
 * so a "₹1,000 line item" reads as a sensible price there too (e.g. ~$36, not $12).
 */
export const SCALE: Record<string, number> = {
  INR: 1, USD: 0.036, CAD: 0.05, GBP: 0.029, EUR: 0.033, AUD: 0.055, NZD: 0.06, SGD: 0.047,
  AED: 0.13, SAR: 0.135, QAR: 0.13, JPY: 5.4, CNY: 0.26, KRW: 48, HKD: 0.28, IDR: 560, MYR: 0.16,
  THB: 1.2, PHP: 2, VND: 880, PKR: 5, BDT: 2.5, LKR: 5, NPR: 1.6, ZAR: 0.65, NGN: 40, KES: 3,
  EGP: 1.7, BRL: 0.19, MXN: 0.65, ARS: 40, CLP: 33, COP: 140, CHF: 0.032, SEK: 0.37, NOK: 0.38,
  DKK: 0.25, PLN: 0.14, CZK: 0.8, TRY: 1.4, ILS: 0.13,
}

/** Countries whose calendar week starts on Sunday. */
const WEEK_STARTS_SUNDAY = new Set(["US", "CA", "MX", "BR", "JP", "IL"])

/** Round to a tidy figure for the size of the number (1, 5, 10, 50, 500, 5 000 steps). */
export function nice(v: number) {
  const step = v < 20 ? 1 : v < 100 ? 5 : v < 1000 ? 10 : v < 10000 ? 50 : v < 100000 ? 500 : 5000
  return Math.max(1, Math.round(v / step) * step)
}

/* ------------------------------------------------------------------ */
/*  Base demo data (in INR; converted per region below)                */
/* ------------------------------------------------------------------ */

type Md = [month: number, day: number]

const SEED: { n: number; status: Status; due: Md; items: [name: string, qty: number, rate: number][] }[] = [
  { n: 1042, status: "paid", due: [2, 24], items: [["Fabric roll", 30, 1000], ["Packaging", 15, 1000]] },
  { n: 1041, status: "pending", due: [2, 26], items: [["Cotton thread", 60, 150], ["Labels", 30, 100]] },
  { n: 1040, status: "paid", due: [2, 18], items: [["Bulk fabric", 100, 800], ["Dyeing", 100, 200]] },
  { n: 1039, status: "overdue", due: [2, 10], items: [["Sample sets", 20, 400]] },
  { n: 1038, status: "pending", due: [3, 5], items: [["Gift boxes", 500, 500]] },
]

const BASE_PAYABLES: { due: Md; amount: number; paid: boolean }[] = [
  { due: [2, 16], amount: 281170, paid: true },
  { due: [2, 20], amount: 181360, paid: false },
  { due: [2, 21], amount: 59250, paid: false },
]

const POOL_DUE: Md[] = [[2, 28], [3, 2], [3, 7], [3, 10], [3, 14], [3, 18]]

const BASE_RANGES: Record<RangeKey, RangeData> = {
  "7D": {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    values: [52000, 114790, 68000, 91000, 76000, 48000, 36460],
    delta: "+12.4%",
  },
  "30D": {
    labels: ["1–3", "4–6", "7–9", "10–12", "13–15", "16–18", "19–21", "22–24", "25–27", "28–30"],
    values: [210000, 265000, 240000, 298000, 226000, 310000, 255000, 262350, 198000, 223000],
    delta: "+8.1%",
  },
  "90D": {
    labels: ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8", "W9", "W10", "W11", "W12"],
    values: [520000, 545000, 580000, 560000, 600000, 640000, 610000, 590000, 630000, 660000, 640000, 617800],
    delta: "+15.6%",
  },
}

/* ------------------------------------------------------------------ */
/*  Builder                                                            */
/* ------------------------------------------------------------------ */

export function buildHeroData(geo: Pick<Geo, "country" | "currency" | "locale">): HeroData {
  const { country, currency, locale } = geo

  const pack = PACKS[PACK_OF[country] ?? "global"]
  const [taxLabel, taxPct] = TAX[country] ?? DEFAULT_TAX
  const taxRate = taxPct / 100
  const scale = SCALE[currency] ?? SCALE.USD

  // INR is the base, so leave it untouched; everything else gets scaled + tidied
  const conv = (n: number) => (scale === 1 ? n : nice(n * scale))

  let money: Intl.NumberFormat | null = null
  try {
    money = new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      currencyDisplay: "narrowSymbol",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    })
  } catch {
    money = null
  }
  const fmt = (n: number) => (money ? money.format(n) : `${currency} ${Math.round(n).toLocaleString()}`)

  let dateFmt: Intl.DateTimeFormat | null = null
  try {
    // fixed year + UTC so server and browser always print the same thing
    dateFmt = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: "UTC" })
  } catch {
    dateFmt = null
  }
  const date = ([m, d]: Md) => (dateFmt ? dateFmt.format(new Date(Date.UTC(2027, m - 1, d))) : `${d}/${m}`)

  const invoices: Invoice[] = SEED.map((s, i) => ({
    id: `${pack.prefix}-${s.n}`,
    client: pack.clients[i],
    due: date(s.due),
    status: s.status,
    taxRate,
    items: s.items.map(([name, qty, rate]) => ({ name, qty, rate: conv(rate) })),
  }))

  const payables: Payable[] = BASE_PAYABLES.map((p, i) => ({
    id: `p${i + 1}`,
    name: pack.payables[i],
    due: date(p.due),
    amount: conv(p.amount),
    paid: p.paid,
  }))

  const sundayFirst = WEEK_STARTS_SUNDAY.has(country)
  const ranges = {} as Record<RangeKey, RangeData>
  for (const key of Object.keys(BASE_RANGES) as RangeKey[]) {
    const base = BASE_RANGES[key]
    let labels = base.labels
    let values = base.values.map(conv)
    if (key === "7D" && sundayFirst) {
      labels = ["Sun", ...labels.slice(0, 6)]
      values = [values[6], ...values.slice(0, 6)]
    }
    ranges[key] = { labels, values, delta: base.delta }
  }

  return {
    fmt,
    rate: conv,
    tax: { label: taxLabel, rate: taxRate, text: `${taxLabel} ${+taxPct.toFixed(1)}%` },
    invoices,
    payables,
    ranges,
    clientPool: pack.clients.slice(5),
    dueDates: POOL_DUE.map(date),
    prefix: pack.prefix,
    nextNo: 1043,
  }
}
