"use client"

import { useEffect, useRef } from "react"

import { cn } from "@/lib/utils"

type DotGridProps = {
  /** distance between dots, px */
  spacing?: number
  /** how far from the cursor the effect reaches, px */
  radius?: number
  /**
   * Colour of the resting dots. Leave it out and the grid follows the theme's foreground
   * colour: soft slate dots on light backgrounds, soft white dots on dark ones.
   */
  color?: string
  /** colour of the dots the cursor lights up (lime) */
  accent?: string
  /** deeper shade of the accent, used to outline lit dots so lime stays visible on light backgrounds */
  accentInk?: string
  /** fade the dots out towards the bottom edge. Off by default so the grid looks the same everywhere. */
  fadeBottom?: boolean
  className?: string
}

/** "#c6f135" / "#cf3" → [198, 241, 53]; anything else falls back to the default lime. */
function rgbOf(hex: string): [number, number, number] {
  const m = hex.trim().replace("#", "")
  const full = m.length === 3 ? m.replace(/./g, (c) => c + c) : m
  if (/^[0-9a-f]{6}$/i.test(full)) {
    const n = parseInt(full, 16)
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
  }
  return [198, 241, 53]
}

/**
 * Dotted background that reacts to the cursor. Designed light-first:
 *  - resting dots take the theme's foreground colour, so they're visible on white and on black;
 *  - near the pointer a soft lime wash appears, and dots grow, turn lime and drift away slightly;
 *  - on light backgrounds lit dots get a deeper-lime outline, on dark ones a plain glow.
 * It re-reads the theme whenever the page switches between light and dark.
 *
 * Put it inside a `relative isolate` wrapper; it fills the wrapper and sits behind the content.
 */
export function DotGrid({
  spacing = 26,
  radius = 190,
  color,
  accent = "#c6f135",
  accentInk = "#5f7d0a",
  fadeBottom = false,
  className,
}: DotGridProps) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const acc = rgbOf(accent).join(",")

    let w = 0
    let h = 0
    let raf = 0
    const target = { x: -9999, y: -9999 } // where the pointer is (client coords)
    const cur = { x: -9999, y: -9999 } // eased position we actually draw
    // tighter dots + smaller reach on narrow screens (set in resize)
    let sp = spacing
    let rad = radius
    let strength = 0 // 0..1, fades the effect in/out
    let wantStrength = 0

    // ---- theme -------------------------------------------------------------------------
    // The canvas has `text-foreground`, so its computed colour is the theme's foreground.
    // Whether that is light or dark tells us which theme we're on, whatever mechanism toggles it.
    const probe = document.createElement("canvas")
    probe.width = probe.height = 1
    const pctx = probe.getContext("2d", { willReadFrequently: true })

    let rest = "#0f172a"
    let dark = false

    function readTheme() {
      if (!canvas) return
      rest = color ?? getComputedStyle(canvas).color
      if (pctx) {
        pctx.clearRect(0, 0, 1, 1)
        pctx.fillStyle = "#808080"
        pctx.fillStyle = rest // ignored if the browser can't parse it
        pctx.fillRect(0, 0, 1, 1)
        const [r, g, b] = pctx.getImageData(0, 0, 1, 1).data
        dark = 0.2126 * r + 0.7152 * g + 0.0722 * b > 140 // light foreground → dark theme
      }
    }

    // ---- drawing -----------------------------------------------------------------------
    function draw() {
      if (!canvas || !ctx) return
      ctx.clearRect(0, 0, w, h)

      const rect = canvas.getBoundingClientRect()
      const cx = cur.x - rect.left
      const cy = cur.y - rect.top

      // soft lime wash under the pointer
      if (strength > 0.01) {
        const reach = rad * 1.2
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, reach)
        g.addColorStop(0, `rgba(${acc},${(dark ? 0.1 : 0.2) * strength})`)
        g.addColorStop(1, `rgba(${acc},0)`)
        ctx.fillStyle = g
        ctx.fillRect(cx - reach, cy - reach, reach * 2, reach * 2)
      }

      const cols = Math.ceil(w / sp) + 1
      const rows = Math.ceil(h / sp) + 1
      const offX = (w - (cols - 1) * sp) / 2
      const offY = (h - (rows - 1) * sp) / 2

      const baseA = dark ? 0.3 : 0.22
      const baseR = dark ? 1 : 1.15
      const hot: number[] = [] // x, y, t triplets for the accent pass

      ctx.fillStyle = rest
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = offX + c * sp
          const y = offY + r * sp
          let px = x
          let py = y
          let t = 0

          if (strength > 0.01) {
            const dx = x - cx
            const dy = y - cy
            const d = Math.hypot(dx, dy)
            if (d < rad) {
              const f = 1 - d / rad
              t = f * f * strength
              const k = d || 1
              px += (dx / k) * 8 * t
              py += (dy / k) * 8 * t
            }
          }

          ctx.globalAlpha = baseA + 0.2 * t
          ctx.beginPath()
          ctx.arc(px, py, baseR + 1.8 * t, 0, Math.PI * 2)
          ctx.fill()

          if (t > 0.03) hot.push(px, py, t)
        }
      }

      // accent pass: lit-up dots on top (glow → lime dot → outline on light backgrounds)
      for (let i = 0; i < hot.length; i += 3) {
        const x = hot[i]
        const y = hot[i + 1]
        const t = hot[i + 2]
        const dotR = baseR + 1.8 * t

        ctx.globalAlpha = 1
        ctx.fillStyle = `rgba(${acc},${(dark ? 0.12 : 0.22) * t})`
        ctx.beginPath()
        ctx.arc(x, y, 6 + 10 * t, 0, Math.PI * 2)
        ctx.fill()

        ctx.globalAlpha = Math.min(1, t * 1.2)
        ctx.fillStyle = accent
        ctx.beginPath()
        ctx.arc(x, y, dotR, 0, Math.PI * 2)
        ctx.fill()

        if (!dark) {
          ctx.globalAlpha = Math.min(1, t * 1.1) * 0.75
          ctx.strokeStyle = accentInk
          ctx.lineWidth = 0.9
          ctx.stroke()
        }
      }
      ctx.globalAlpha = 1
    }

    function tick() {
      cur.x += (target.x - cur.x) * 0.18
      cur.y += (target.y - cur.y) * 0.18
      strength += (wantStrength - strength) * 0.12
      draw()

      const settled =
        Math.abs(target.x - cur.x) < 0.5 &&
        Math.abs(target.y - cur.y) < 0.5 &&
        Math.abs(wantStrength - strength) < 0.01

      if (settled) {
        if (wantStrength === 0) {
          strength = 0
          draw()
        }
        raf = 0
      } else {
        raf = requestAnimationFrame(tick)
      }
    }

    function kick() {
      if (!raf) raf = requestAnimationFrame(tick)
    }

    function resize() {
      if (!canvas || !ctx) return
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = rect.width
      h = rect.height
      const small = w < 640
      sp = small ? spacing * 0.85 : spacing
      rad = small ? radius * 0.65 : radius
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      draw()
    }

    function onMove(e: PointerEvent) {
      target.x = e.clientX
      target.y = e.clientY
      if (cur.x < -999) {
        cur.x = target.x
        cur.y = target.y
      }
      wantStrength = 1
      kick()
    }

    function onLeave() {
      wantStrength = 0
      kick()
    }

    // touch has no "hover": clear the glow when the finger lifts
    function onUp(e: PointerEvent) {
      if (e.pointerType !== "mouse") onLeave()
    }

    function onScroll() {
      // the canvas moved under a stationary pointer
      if (strength > 0.01) kick()
    }

    function onThemeChange() {
      readTheme()
      draw()
    }

    readTheme()
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    // light/dark switches: a class or attribute on <html> (next-themes, shadcn) or the OS setting
    const mo = new MutationObserver(onThemeChange)
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "style"] })
    const mq = window.matchMedia("(prefers-color-scheme: dark)")
    mq.addEventListener("change", onThemeChange)

    if (!reduceMotion) {
      window.addEventListener("pointermove", onMove, { passive: true })
      window.addEventListener("pointerdown", onMove, { passive: true })
      window.addEventListener("pointerup", onUp)
      window.addEventListener("pointercancel", onUp)
      window.addEventListener("scroll", onScroll, { passive: true })
      document.documentElement.addEventListener("pointerleave", onLeave)
    }

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      mo.disconnect()
      mq.removeEventListener("change", onThemeChange)
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerdown", onMove)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointercancel", onUp)
      window.removeEventListener("scroll", onScroll)
      document.documentElement.removeEventListener("pointerleave", onLeave)
    }
  }, [spacing, radius, color, accent, accentInk])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={cn(
        "text-foreground pointer-events-none absolute inset-0 -z-10 size-full",
        fadeBottom && "[mask-image:linear-gradient(to_bottom,#000_55%,transparent)]",
        className
      )}
    />
  )
}