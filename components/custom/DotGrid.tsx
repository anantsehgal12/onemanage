"use client"

import { useEffect, useRef } from "react"

import { cn } from "@/lib/utils"

type DotGridProps = {
  /** distance between dots, px */
  spacing?: number
  /** how far from the cursor the effect reaches, px */
  radius?: number
  /** colour of the resting dots (white, slightly grey) */
  color?: string
  /** colour of the dots the cursor lights up */
  accent?: string
  className?: string
}

/**
 * Dotted background that reacts to the cursor: dots near the pointer grow,
 * light up in `accent` and get nudged slightly away, with a soft trailing ease.
 *
 * Put it inside a `relative isolate` wrapper; it fills the wrapper and sits behind
 * the content.
 */
export function DotGrid({
  spacing = 26,
  radius = 190,
  color = "white",
  accent = "#c6f135",
  className,
}: DotGridProps) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    let w = 0
    let h = 0
    let raf = 0
    const target = { x: -9999, y: -9999 } // where the pointer is (client coords)
    const cur = { x: -9999, y: -9999 } // eased position we actually draw
    let strength = 0 // 0..1, fades the effect in/out
    let wantStrength = 0

    function draw() {
      if (!canvas || !ctx) return
      ctx.clearRect(0, 0, w, h)

      const rect = canvas.getBoundingClientRect()
      const cx = cur.x - rect.left
      const cy = cur.y - rect.top

      const cols = Math.ceil(w / spacing) + 1
      const rows = Math.ceil(h / spacing) + 1
      const offX = (w - (cols - 1) * spacing) / 2
      const offY = (h - (rows - 1) * spacing) / 2

      const hot: number[] = [] // x, y, t triplets for the accent pass

      ctx.fillStyle = color
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = offX + c * spacing
          const y = offY + r * spacing
          let px = x
          let py = y
          let t = 0

          if (strength > 0.01) {
            const dx = x - cx
            const dy = y - cy
            const d = Math.hypot(dx, dy)
            if (d < radius) {
              const f = 1 - d / radius
              t = f * f * strength
              const k = d || 1
              px += (dx / k) * 8 * t
              py += (dy / k) * 8 * t
            }
          }

          ctx.globalAlpha = 0.3 + 0.3 * t
          ctx.beginPath()
          ctx.arc(px, py, 1 + 1.8 * t, 0, Math.PI * 2)
          ctx.fill()

          if (t > 0.03) hot.push(px, py, t)
        }
      }

      // accent pass: lit-up dots on top
      ctx.fillStyle = accent
      for (let i = 0; i < hot.length; i += 3) {
        const t = hot[i + 2]
        ctx.globalAlpha = Math.min(1, t * 1.1)
        ctx.beginPath()
        ctx.arc(hot[i], hot[i + 1], 1 + 1.8 * t, 0, Math.PI * 2)
        ctx.fill()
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

    function onScroll() {
      // the canvas moved under a stationary pointer
      if (strength > 0.01) kick()
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    if (!reduceMotion) {
      window.addEventListener("pointermove", onMove, { passive: true })
      window.addEventListener("scroll", onScroll, { passive: true })
      document.documentElement.addEventListener("pointerleave", onLeave)
    }

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("scroll", onScroll)
      document.documentElement.removeEventListener("pointerleave", onLeave)
    }
  }, [spacing, radius, color, accent])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 -z-10 size-full",
        // fade the dots out towards the bottom so they don't compete with the cards
        "[mask-image:linear-gradient(to_bottom,#000_55%,transparent)]",
        className
      )}
    />
  )
}