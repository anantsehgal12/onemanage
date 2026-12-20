import Link from "next/link"

import { RegionSwitcher } from "@/components/custom/RegionSwitcher"
import { FOOTER, type FooterLink } from "@/lib/footer"
import type { Geo } from "@/lib/geo"
import { taxLabelFor } from "@/lib/hero-data"

const linkClass =
  "text-muted-foreground hover:text-foreground inline-block py-1 text-sm transition-colors outline-none focus-visible:text-foreground focus-visible:underline"

function FooterAnchor({ link, className }: { link: FooterLink; className?: string }) {
  if (link.external) {
    return (
      <a href={link.href} target="_blank" rel="noopener noreferrer" className={className}>
        {link.label}
      </a>
    )
  }
  return (
    <Link href={link.href} className={className}>
      {link.label}
    </Link>
  )
}

/**
 * Site footer: CTA card, brand + link columns, region switcher, legal bar and a big faded wordmark.
 * Content comes from `@/lib/footer`. Uses theme tokens, so it works in light and dark mode.
 */
export function Footer({ geo }: { geo: Geo }) {
  const tax = taxLabelFor(geo.country)
  const t = (s: string) => s.replaceAll("{tax}", tax)
  const year = new Date().getFullYear()

  return (
    <footer className="relative px-3 pt-6 md:px-4">
      <style>{`
        @keyframes om-ft-ping { 0% { transform: scale(1); opacity: .6; } 100% { transform: scale(2.6); opacity: 0; } }
        .om-ft-ping { animation: om-ft-ping 2s ease-out infinite; }
        @media (prefers-reduced-motion: reduce) { .om-ft-ping { animation: none; opacity: 0; } }
      `}</style>

      <div className="mx-auto max-w-[1500px]">
        {/* CTA card */}
        <div className="border-foreground/10 bg-card/90 relative overflow-hidden rounded-3xl border p-6 text-center sm:p-10 lg:p-14">
          {/* soft lime glow behind the text */}
          <div
            aria-hidden
            className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[36rem] max-w-full -translate-x-1/2 rounded-full opacity-60 blur-3xl"
            style={{ background: "radial-gradient(closest-side, rgba(198,241,53,.35), transparent)" }}
          />
          <div className="relative">
            <h2 className="mx-auto max-w-2xl font-[family-name:var(--font-manrope)] text-[28px] leading-[1.12] font-bold tracking-tight text-balance sm:text-4xl lg:text-5xl">
              {FOOTER.cta.title}
            </h2>
            <p className="text-muted-foreground mx-auto mt-4 max-w-xl text-sm leading-relaxed text-pretty sm:text-base lg:text-lg">
              {FOOTER.cta.subtitle}
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href={FOOTER.cta.primary.href}
                className="inline-flex h-12 w-full max-w-xs items-center justify-center rounded-md bg-[#c6f135] px-10 font-[family-name:var(--font-manrope)] font-bold tracking-tight !text-black transition-colors hover:bg-[#b8e32a] sm:w-auto"
              >
                {FOOTER.cta.primary.label}
              </Link>
              <Link
                href={FOOTER.cta.secondary.href}
                className="border-foreground/15 hover:bg-foreground/[0.06] inline-flex h-12 w-full max-w-xs items-center justify-center rounded-md border px-8 font-[family-name:var(--font-manrope)] font-bold tracking-tight transition-colors sm:w-auto"
              >
                {FOOTER.cta.secondary.label}
              </Link>
            </div>
          </div>
        </div>

        {/* Brand + links */}
        <div className="grid gap-12 px-2 pt-14 pb-10 sm:px-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,2.7fr)] lg:gap-16">
          <div className="flex max-w-sm flex-col items-start">
            <Link
              href="/"
              className="font-[family-name:var(--font-manrope)] text-2xl font-extrabold tracking-tight"
            >
              <span>one</span>
              <span className="text-[#c6f135]">Manage.</span>
            </Link>
            <p className="text-muted-foreground mt-4 text-sm leading-relaxed text-pretty">{FOOTER.brandTagline}</p>

            <div className="mt-6">
              <p className="text-muted-foreground mb-2 text-xs font-medium tracking-wide uppercase">Region</p>
              <RegionSwitcher geo={geo} />
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {FOOTER.socials.map((s) => (
                <FooterAnchor
                  key={s.label}
                  link={s}
                  className="border-foreground/10 bg-foreground/[0.04] hover:bg-foreground/[0.08] inline-flex h-9 items-center rounded-md border px-3 text-[13px] font-medium transition-colors"
                />
              ))}
            </div>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4">
            {FOOTER.columns.map((col) => (
              <div key={col.title}>
                <h3 className="font-[family-name:var(--font-manrope)] text-sm font-bold tracking-tight">{col.title}</h3>
                <ul className="mt-3 space-y-1">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <FooterAnchor link={{ ...l, label: t(l.label) }} className={linkClass} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        {/* Legal bar */}
        <div className="border-foreground/10 text-muted-foreground flex flex-col items-center justify-between gap-3 border-t px-2 py-6 text-center text-xs sm:flex-row sm:px-4 sm:text-left sm:text-[13px]">
          <p>
            © {year} {FOOTER.legalName}. All rights reserved.
          </p>

          {FOOTER.status && (
            <Link
              href={FOOTER.status.href}
              className="hover:text-foreground inline-flex items-center gap-2 transition-colors"
            >
              <span className="relative flex size-2">
                <span className="om-ft-ping absolute inline-flex size-full rounded-full bg-[#c6f135]" />
                <span className="relative inline-flex size-2 rounded-full bg-[#c6f135] ring-1 ring-[#5f7d0a]/40" />
              </span>
              {FOOTER.status.label}
            </Link>
          )}
        </div>
      </div>

      {/* Big faded wordmark, cropped by the bottom edge */}
      <div aria-hidden className="mx-auto h-[clamp(64px,13vw,190px)] max-w-[1500px] overflow-hidden select-none">
        <p className="text-foreground text-center font-[family-name:var(--font-manrope)] text-[clamp(72px,17vw,250px)] leading-[0.9] font-extrabold tracking-tighter whitespace-nowrap">
          one<span className="text-[#c6f135]">Manage.</span>
        </p>
      </div>
    </footer>
  )
}
