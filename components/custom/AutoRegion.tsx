"use client"

import { useEffect } from "react"

import { setRegion } from "@/lib/region-actions"

type Resp = { country?: string; country_code?: string; success?: boolean }

// Free, HTTPS, CORS-enabled IP→country lookups. Tried in order.
const SOURCES: { url: string; pick: (d: Resp) => string | undefined }[] = [
  { url: "https://api.country.is/", pick: (d) => d.country },
  { url: "https://ipwho.is/", pick: (d) => (d.success === false ? undefined : d.country_code) },
]

const TRIED = "om-region-tried"

/**
 * Renders nothing. When the server could only guess the country (no host geo headers, no saved
 * choice), look the visitor up by IP from the browser, save it in the region cookie and let the
 * page re-render. Runs at most once per tab session.
 */
export function AutoRegion() {
  useEffect(() => {
    if (sessionStorage.getItem(TRIED)) return

    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), 5000)

    ;(async () => {
      try {
        for (const source of SOURCES) {
          try {
            const res = await fetch(source.url, { signal: ctrl.signal })
            if (!res.ok) continue
            const code = source.pick((await res.json()) as Resp)
            if (code && /^[A-Za-z]{2}$/.test(code)) {
              sessionStorage.setItem(TRIED, "1")
              await setRegion(code.toUpperCase())
              return
            }
          } catch {
            // blocked / offline / timed out → try the next source
          }
        }
        if (!ctrl.signal.aborted) sessionStorage.setItem(TRIED, "1") // all failed; don't retry this session
      } finally {
        clearTimeout(timer)
      }
    })()

    return () => {
      clearTimeout(timer)
      ctrl.abort() // React strict mode mounts twice in dev; the second run does the real work
    }
  }, [])

  return null
}