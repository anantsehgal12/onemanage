import { cookies, headers } from "next/headers"

import { REGION_COOKIE, currencyFor, nameFor } from "@/lib/countries"

export type Geo = {
  /** ISO 3166-1 alpha-2, e.g. "IN" (also drives the flag) */
  country: string
  /** English name, e.g. "India" */
  name: string
  /** ISO 4217, e.g. "INR" */
  currency: string
  /** short symbol, e.g. "₹" */
  symbol: string
  /** BCP-47 locale for number formatting, e.g. "en-IN" */
  locale: string
  /** how the country was decided; "default" means we're guessing and the client should detect */
  source: "override" | "cookie" | "host" | "default"
}

/** Used when nothing can be detected (e.g. local dev with no geo headers). */
const DEFAULT_COUNTRY = "IN"

/** Accepts "in", "IN", " In " → "IN"; rejects junk and Cloudflare's "XX"/"T1". */
function clean(value?: string | null) {
  const code = value?.trim().toUpperCase()
  return code && /^[A-Z]{2}$/.test(code) && code !== "XX" && code !== "T1" ? code : undefined
}

function symbolFor(currency: string, locale: string) {
  try {
    return (
      new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
        currencyDisplay: "narrowSymbol",
      })
        .formatToParts(0)
        .find((p) => p.type === "currency")?.value ?? currency
    )
  } catch {
    return currency
  }
}

/**
 * Server-only. Order of trust:
 *   1. `override` (e.g. ?country=US while testing)
 *   2. the visitor's saved region (cookie: set by the navbar switcher or by <AutoRegion />)
 *   3. host geo headers: Vercel → Cloudflare → CloudFront (real IP lookup, done by the host)
 *   4. DEFAULT_COUNTRY, with source "default" so the browser can detect via IP and correct it
 *
 * Accept-Language is deliberately NOT used: it's the browser's language (en-GB, en-US…),
 * not where the visitor is.
 *
 * Reading cookies/headers makes the page dynamic (rendered per request).
 */
export async function detectGeo(overrideParam?: string): Promise<Geo> {
  const [h, jar] = await Promise.all([headers(), cookies()])

  const override = clean(overrideParam)
  const saved = clean(jar.get(REGION_COOKIE)?.value)
  const host =
    clean(h.get("x-vercel-ip-country")) ??
    clean(h.get("cf-ipcountry")) ??
    clean(h.get("cloudfront-viewer-country"))

  const country = override ?? saved ?? host ?? DEFAULT_COUNTRY
  const source: Geo["source"] = override
    ? "override"
    : saved
      ? "cookie"
      : host
        ? "host"
        : "default"

  const currency = currencyFor(country)
  const locale = `en-${country}`

  return {
    country,
    name: nameFor(country),
    currency,
    symbol: symbolFor(currency, locale),
    locale,
    source,
  }
}