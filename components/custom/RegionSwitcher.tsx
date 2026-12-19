"use client"

import { useTransition } from "react"
import { Check, ChevronDown, Globe } from "lucide-react"
// @ts-expect-error flag-icons ships CSS without TypeScript declarations
import "flag-icons/css/flag-icons.min.css"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { COUNTRIES } from "@/lib/countries"
import type { Geo } from "@/lib/geo"
import { setRegion } from "@/lib/region-actions"
import { cn } from "@/lib/utils"

/** SVG flag (emoji flags don't render on Windows, so we don't use them). */
function Flag({ code, className }: { code: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(`fi fi-${code.toLowerCase()} ring-foreground/10 rounded-[3px] ring-1`, className)}
    />
  )
}

export function RegionSwitcher({ geo }: { geo: Geo }) {
  const [pending, startTransition] = useTransition()

  function choose(code: string | null) {
    startTransition(async () => {
      await setRegion(code)
    })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          aria-label={`Region: ${geo.name}. Change region`}
          className={cn(
            // 40px tall = comfortable tap target; compact (flag + chevron) on phones
            "bg-foreground/[0.15] hover:bg-foreground/[0.2] inline-flex h-10 items-center gap-2 rounded-md px-2.5 sm:px-3",
            "font-[family-name:var(--font-manrope)] text-sm font-semibold transition-colors outline-none",
            "focus-visible:ring-2 focus-visible:ring-[#c6f135]",
            pending && "opacity-60"
          )}
        >
          <Flag code={geo.country} className="text-base" />
          <span className="hidden max-w-[9rem] truncate sm:inline md:hidden lg:inline">{geo.name}</span>
          <span className="text-foreground/60 hidden md:inline">{geo.currency}</span>
          <ChevronDown className="text-foreground/60 size-3.5" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={8}
        collisionPadding={16}
        className="max-h-[min(20rem,70dvh)] w-[min(16rem,calc(100vw-2rem))] overflow-y-auto"
      >
        <DropdownMenuLabel className="text-muted-foreground text-xs">Region</DropdownMenuLabel>

        <DropdownMenuItem onSelect={() => choose(null)} className="min-h-10 gap-2.5 sm:min-h-8">
          <Globe className="text-muted-foreground size-4" />
          <span className="flex-1">Detect automatically</span>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        {COUNTRIES.map((c) => (
          <DropdownMenuItem
            key={c.code}
            onSelect={() => choose(c.code)}
            className="min-h-10 gap-2.5 sm:min-h-8"
          >
            <Flag code={c.code} />
            <span className="flex-1 truncate">{c.name}</span>
            {c.code === geo.country ? (
              <Check className="size-4" />
            ) : (
              <span className="text-muted-foreground text-xs">{c.currency}</span>
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}