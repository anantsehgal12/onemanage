// Everything the pricing section shows lives here: copy, plans, prices (in INR), features, FAQs.
// Edit this file to change the pricing page; the UI (components/custom/Pricing.tsx) only renders it.
// Plain data + helpers, so it is safe to import from server and client code.

import type { Geo } from "@/lib/geo"
import { SCALE, nice, taxLabelFor } from "@/lib/hero-data"

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export type BillingCycle = "monthly" | "yearly"
const auth = process.env.AUTH

export type Plan = {
  id: string
  name: string
  tagline: string
  /**
   * Price in INR per month when billed monthly.
   *   0    → shown as "Free"
   *   null → shown as "Custom" (contact sales)
   */
  monthlyInr: number | null
  /**
   * Optional: INR per month when billed yearly. If left out it is
   * monthlyInr × (1 − PRICING.yearlyDiscount), rounded.
   */
  yearlyMonthlyInr?: number
  /** small unit text under the price, e.g. "per workspace / month" */
  unit?: string
  /** pill shown on top of the card, e.g. "Most popular" */
  badge?: string
  /** gets the lime outline */
  highlighted?: boolean
  cta: { label: string; href: string }
  /** line above the list, e.g. "Everything in Free, plus:" */
  featuresIntro?: string
  /** `{tax}` becomes "GST" in India, "VAT" / "Sales tax" / … elsewhere */
  features: string[]
}

export type Faq = { q: string; a: string }

/* ------------------------------------------------------------------ */
/*  Section copy + settings                                            */
/* ------------------------------------------------------------------ */

export const PRICING = {
  eyebrow: "Pricing",
  title: "Simple pricing that grows with your business",
  subtitle:
    "Start free, then upgrade when you need more people, more modules or more control. No setup fees, cancel any time.",

  /** 0.2 = 20% off when billed yearly. Set to 0 to hide the billing toggle. */
  yearlyDiscount: 0.2,
  /** which cycle is selected first */
  defaultCycle: "yearly" as BillingCycle,

  /** show prices in the visitor's currency (converted from INR). false → always INR */
  localizeCurrency: true,

  trialNote: "14-day free trial on every paid plan. No card required.",
  faqTitle: "Questions, answered",
}

/* ------------------------------------------------------------------ */
/*  Plans (all prices in INR)                                          */
/* ------------------------------------------------------------------ */

export const PLANS: Plan[] = [
  {
    id: "free",
    name: "Free",
    tagline: "For solo founders getting their first invoices out.",
    monthlyInr: 0,
    unit: "free forever",
    cta: { label: "Start free", href: "/sign-up?plan=free" },
    features: [
      "1 user",
      "20 invoices a month",
      "{tax}-ready invoice templates",
      "Expense tracking",
      "Basic reports",
      "Email support",
    ],
  },
  {
    id: "growth",
    name: "Growth",
    tagline: "For small teams that bill and spend every week.",
    monthlyInr: 999,
    unit: "per month",
    badge: "Most popular",
    highlighted: true,
    cta: { label: "Start 14-day trial", href: "/sign-up?plan=growth" },
    featuresIntro: "Everything in Free, plus:",
    features: [
      "Up to 5 users",
      "Unlimited invoices & quotes",
      "Payment reminders",
      "Payables & vendor bills",
      "{tax} summaries ready to file",
      "Inventory (single location)",
      "Live dashboards",
    ],
  },
  {
    id: "business",
    name: "Business",
    tagline: "For growing companies with payroll, stock and a team.",
    monthlyInr: 2499,
    unit: "per month",
    cta: { label: "Start 14-day trial", href: auth ?? "/" },
    featuresIntro: "Everything in Growth, plus:",
    features: [
      "Up to 25 users",
      "Payroll & payslips",
      "Multi-location inventory",
      "Workflow automation",
      "Roles & permissions",
      "Custom reports & exports",
      "Priority support",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    tagline: "For large teams that need control, scale and a named contact.",
    monthlyInr: null,
    unit: "tailored to your team",
    cta: { label: "Talk to sales", href: "/contact" },
    featuresIntro: "Everything in Business, plus:",
    features: [
      "Unlimited users",
      "SSO & audit logs",
      "Custom integrations & API access",
      "Dedicated account manager",
      "99.9% uptime SLA",
      "Onboarding & data migration",
    ],
  },
]

/* ------------------------------------------------------------------ */
/*  FAQs                                                               */
/* ------------------------------------------------------------------ */

export const FAQS: Faq[] = [
  {
    q: "Can I change plans later?",
    a: "Yes. Upgrade or downgrade whenever you like from your account settings. We pro-rate the difference so you only pay for what you use.",
  },
  {
    q: "Do I need a card to start the trial?",
    a: "No. Paid plans come with a 14-day free trial and we don't ask for card details until you decide to continue.",
  },
  {
    q: "What happens if I go over my plan's limits?",
    a: "Nothing breaks. We'll let you know when you're close to a limit and you can upgrade in a click. Your data is never locked or deleted.",
  },
  {
    q: "Is {tax} included in the price?",
    a: "Prices are shown before {tax}. Any applicable {tax} is added at checkout and shown clearly on your invoice.",
  },
  {
    q: "Do you offer discounts for NGOs, students or startups?",
    a: "We do. Get in touch and tell us a little about your organisation, and we'll sort out something fair.",
  },
]

/* ------------------------------------------------------------------ */
/*  Localisation (INR → visitor's currency)                            */
/* ------------------------------------------------------------------ */

/**
 * INR → local price that looks like a real price list ($39, £29, €39, AED 129…).
 * Uses the same scale table as the hero cards, so the numbers stay consistent across the page.
 */
function localize(inr: number, currency: string): number {
  const scale = SCALE[currency] ?? SCALE.USD
  if (scale === 1) return inr // INR: show your numbers exactly
  const v = inr * scale
  if (v < 10) return Math.max(1, Math.round(v))
  if (v < 1000) return Math.max(9, Math.round(v / 10) * 10 - 1) // charm pricing: 29, 39, 89…
  return nice(v)
}

export type ResolvedPlan = Omit<Plan, "features" | "monthlyInr" | "yearlyMonthlyInr"> & {
  kind: "free" | "paid" | "custom"
  features: string[]
  /** per month, billed monthly (local currency) */
  monthly: number | null
  /** per month, billed yearly (local currency) */
  yearlyMonthly: number | null
  /** total charged per year when billed yearly (local currency) */
  yearlyTotal: number | null
}

export type PricingModel = {
  plans: ResolvedPlan[]
  faqs: Faq[]
  fmt: (n: number) => string
  currency: string
  /** "GST", "VAT", "Sales tax"… */
  taxLabel: string
  /** e.g. 20 */
  discountPct: number
}

/** Turns the INR data above into ready-to-render numbers and text for one visitor. */
export function buildPricing(geo: Pick<Geo, "country" | "currency" | "locale">): PricingModel {
  const currency = PRICING.localizeCurrency ? geo.currency : "INR"
  const locale = PRICING.localizeCurrency ? geo.locale : "en-IN"
  const taxLabel = taxLabelFor(geo.country)
  const withTax = (s: string) => s.replaceAll("{tax}", taxLabel)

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

  const plans: ResolvedPlan[] = PLANS.map((p) => {
    const { monthlyInr, yearlyMonthlyInr, features, ...rest } = p
    const kind = monthlyInr === null ? "custom" : monthlyInr === 0 ? "free" : "paid"

    let monthly: number | null = null
    let yearlyMonthly: number | null = null
    let yearlyTotal: number | null = null

    if (monthlyInr !== null) {
      monthly = monthlyInr === 0 ? 0 : localize(monthlyInr, currency)
      if (monthlyInr === 0) {
        yearlyMonthly = 0
        yearlyTotal = 0
      } else {
        const yInr = yearlyMonthlyInr ?? Math.round(monthlyInr * (1 - PRICING.yearlyDiscount))
        yearlyMonthly = localize(yInr, currency)
        yearlyTotal = yearlyMonthly * 12
      }
    }

    return { ...rest, kind, features: features.map(withTax), monthly, yearlyMonthly, yearlyTotal }
  })

  return {
    plans,
    faqs: FAQS.map((f) => ({ q: withTax(f.q), a: withTax(f.a) })),
    fmt,
    currency,
    taxLabel,
    discountPct: Math.round(PRICING.yearlyDiscount * 100),
  }
}
