import Link from "next/link"

import { HeroCards } from "@/components/custom/HeroCards"
import { Button } from "@/components/ui/button"
import type { Geo } from "@/lib/geo"

/* ------------------------------------------------------------------ */
/*  Hero                                                               */
/* ------------------------------------------------------------------ */

export function Hero({ geo }: { geo: Geo }) {
  const auth = process.env.AUTHURL
  return (
    <section className="p-3 md:p-4">
      {/* keyframes for the hand-drawn circle */}
      <style>{`
        @keyframes om-draw { to { stroke-dashoffset: 0; } }
        .om-squiggle, .om-squiggle-2 { stroke-dasharray: 1; stroke-dashoffset: 1; animation: om-draw .9s cubic-bezier(.65,0,.35,1) forwards; }
        .om-squiggle { animation-delay: .35s; }
        .om-squiggle-2 { animation-delay: .95s; animation-duration: .7s; }
        @media (prefers-reduced-motion: reduce) { .om-squiggle, .om-squiggle-2 { animation: none; stroke-dashoffset: 0; } }
      `}</style>

      {/* No fixed min-height or absolute positioning: the panel grows with its content */}
      <div className="relative mx-auto w-full max-w-[1600px] overflow-hidden rounded-3xl md:rounded-[2rem]">
        {/* Headline */}
        <div className="relative z-10 flex flex-col items-center px-4 pt-10 text-center sm:px-6 sm:pt-14 md:pt-16">
          <h1 className="text-foreground max-w-3xl font-[family-name:var(--font-manrope)] text-[34px] leading-[1.15] font-bold tracking-tight text-balance sm:text-5xl sm:leading-[1.12] md:text-6xl lg:text-[64px]">
            Total{" "}
            <span className="relative inline-block font-bold whitespace-nowrap">
              clarity
              <svg
                aria-hidden
                viewBox="0 0 300 110"
                preserveAspectRatio="none"
                fill="none"
                className="pointer-events-none absolute -inset-x-3 -inset-y-2 h-[calc(100%+1rem)] w-[calc(100%+1.5rem)] translate-y-0.5 -rotate-1 overflow-visible text-orange-500 sm:-inset-x-5 sm:-inset-y-3 sm:h-[calc(100%+1.5rem)] sm:w-[calc(100%+2.5rem)]"
              >
                <defs>
                  {/* slight wobble so it looks drawn with a marker, not vector-perfect */}
                  <filter id="om-rough" x="-5%" y="-15%" width="110%" height="130%">
                    <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" result="n" />
                    <feDisplacementMap in="SourceGraphic" in2="n" scale="3" />
                  </filter>
                </defs>
                <g filter="url(#om-rough)" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                  {/* main sweep: starts top-left, goes round, overshoots past the start */}
                  <path
                    d="M46 30 C90 8 190 4 250 18 C292 28 300 62 262 84 C220 106 110 108 56 90 C14 76 8 40 52 22 C80 12 120 8 150 8"
                    strokeWidth="3.5"
                    pathLength={1}
                    vectorEffect="non-scaling-stroke"
                    className="om-squiggle"
                  />
                  {/* lighter retrace, like going over it a second time */}
                  <path
                    d="M40 36 C86 14 190 12 246 24 C286 34 292 64 256 82 C212 100 112 102 62 86"
                    strokeWidth="1.6"
                    opacity=".55"
                    pathLength={1}
                    vectorEffect="non-scaling-stroke"
                    className="om-squiggle-2"
                  />
                </g>
              </svg>
            </span>{" "}
            over every{" "}
            <span className="whitespace-nowrap">
              buck{" "}
              <span
                title={`${geo.name} · ${geo.currency}`}
                className="inline-flex h-[0.95em] min-w-[0.95em] items-center justify-center rounded-[0.28em] bg-[#c6f135] px-[0.18em] align-middle text-[0.62em] leading-none font-bold text-black"
              >
                {geo.symbol}
              </span>
            </span>{" "}
            moving through your business.
          </h1>

          <p className="text-muted-foreground mt-5 max-w-xl text-base leading-relaxed text-pretty md:mt-6 md:text-lg">
            From invoice creation to final settlement, manage billing, expenses,
            and payouts without the spreadsheet mess.
          </p>

          <Button
            asChild
            className="mt-7 h-12 w-full max-w-xs rounded-md bg-[#c6f135] px-10 font-[family-name:var(--font-manrope)] font-bold tracking-tight !text-black hover:bg-[#b8e32a] sm:mt-8 sm:w-auto sm:px-14"
          >
            <Link href={auth ?? '/'}>Start free</Link>
          </Button>
        </div>

        {/* Interactive product cards: swipeable row on phones, 2x2 grid on tablets, one row on wide screens */}
        <div className="relative z-10 mt-10 sm:mt-12 md:mt-14 md:px-6 md:pb-8">
          <HeroCards geo={geo} />
        </div>
      </div>
    </section>
  )
}