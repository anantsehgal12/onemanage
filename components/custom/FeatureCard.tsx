import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

type FeatureCardProps = {
  /** small icon shown in the label chip */
  icon: ReactNode
  /** eyebrow, e.g. "Analytics" (rendered uppercase) */
  label: string
  title: string
  description: ReactNode
  /** the illustration / widget */
  visual: ReactNode
  /**
   * stack: visual on top, text below.
   * row:   text left, visual right from `sm` up (stacked on phones).
   */
  layout?: "stack" | "row"
  className?: string
  visualClassName?: string
}

/** One tile of the feature grid. No client code, so it works from server and client components. */
export function FeatureCard({
  icon,
  label,
  title,
  description,
  visual,
  layout = "stack",
  className,
  visualClassName,
}: FeatureCardProps) {
  const text = (
    <div className={cn("flex flex-col", layout === "row" && "sm:w-[42%] sm:shrink-0")}>
      <div className="text-muted-foreground flex items-center gap-2 text-[11px] font-medium tracking-wider uppercase">
        <span className="bg-foreground/[0.06] border-foreground/10 grid size-7 place-items-center rounded-md border">
          {icon}
        </span>
        {label}
      </div>

      <h3 className="mt-4 font-[family-name:var(--font-manrope)] text-[17px] leading-snug font-bold tracking-tight text-balance">
        {title}
      </h3>
      <p className="text-muted-foreground mt-2 max-w-[34ch] text-sm leading-relaxed text-pretty">{description}</p>
    </div>
  )

  const panel = (
    <div
      className={cn(
        "border-foreground/10 bg-foreground/[0.03] relative overflow-hidden rounded-xl border",
        layout === "row" ? "min-h-40 sm:flex-1" : "min-h-40",
        visualClassName
      )}
    >
      {visual}
    </div>
  )

  return (
    <div
      className={cn(
        "group border-foreground/10 bg-card/90 flex flex-col gap-5 rounded-2xl border p-4 backdrop-blur-md sm:p-5",
        layout === "row" && "sm:flex-row sm:items-stretch sm:gap-6",
        className
      )}
    >
      {layout === "row" ? (
        <>
          {text}
          {panel}
        </>
      ) : (
        <>
          {panel}
          {text}
        </>
      )}
    </div>
  )
}