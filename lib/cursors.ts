// The artwork for the custom cursor set: solid lime bodies (the DotGrid's accent) with a dark outline.
// Lime + dark outline reads on both light and dark pages, so the set needs no light/dark variants.
// Every cursor is a 32 x 32 SVG with a hotspot (the pixel that actually "clicks").

const INK = "#101614" // outline
const LIME = "#c6f135" // same accent as the DotGrid
const OLIVE = "#5f7d0a" // deeper lime, used for the spinner arc

const svg = (body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">${body}</svg>`

/** Draws `shapes` as one lime silhouette with a dark outline (no seams between touching shapes). */
const outlined = (shapes: string, width = 3.4) =>
  `<defs><g id="s">${shapes}</g></defs>` +
  `<use href="#s" fill="${INK}" stroke="${INK}" stroke-width="${width}" stroke-linejoin="round"/>` +
  `<use href="#s" fill="${LIME}"/>`

/* ---- arrow --------------------------------------------------------------------------------- */

const ARROW = "M6 3 L6 25.5 L11 21 L14.8 28.6 L19 26.6 L15.3 19.2 L22 19.2 Z"

const arrowBody = (transform = "") =>
  `<g ${transform ? `transform="${transform}"` : ""}>` +
  `<path d="${ARROW}" fill="${LIME}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/></g>`

/* ---- ring (busy) --------------------------------------------------------------------------- */

const ring = (cx: number, cy: number, r: number) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${INK}" stroke-width="5.4"/>` +
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${LIME}" stroke-width="3"/>` +
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${OLIVE}" stroke-width="3" stroke-linecap="round" ` +
  `stroke-dasharray="${(2 * Math.PI * r * 0.3).toFixed(1)} 100" transform="rotate(-70 ${cx} ${cy})"/>`

/* ---- hands --------------------------------------------------------------------------------- */

const PALM =
  "M10.5 17 H27.2 V22 C27.2 27 23.8 29.8 19 29.8 H16.6 C13.2 29.8 11.2 28 9 25 L5.6 20.6 C4.6 19.2 6.4 17.8 7.8 18.8 L10.5 21 Z"

const lines = (d: string) =>
  `<path d="${d}" fill="none" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>`

const pointer = svg(
  outlined(
    `<rect x="10.5" y="3.5" width="5" height="16" rx="2.5"/>` +
      `<rect x="15" y="11" width="4.6" height="10" rx="2.3"/>` +
      `<rect x="19" y="12" width="4.6" height="10" rx="2.3"/>` +
      `<rect x="23" y="14" width="4.2" height="9" rx="2.1"/>` +
      `<path d="${PALM}"/>`
  ) + lines("M15.3 12.5 V19 M19.3 13.5 V20 M23.3 15.5 V21")
)

const open = svg(
  outlined(
    `<rect x="8" y="6.5" width="4.4" height="13" rx="2.2"/>` +
      `<rect x="12.8" y="3.5" width="4.4" height="15" rx="2.2"/>` +
      `<rect x="17.6" y="4.5" width="4.4" height="14" rx="2.2"/>` +
      `<rect x="22.4" y="8.5" width="4.2" height="11" rx="2.1"/>` +
      `<path d="${PALM.replace("M10.5 17 H27.2", "M8 16 H26.6")}"/>`
  ) + lines("M12.6 8 V16 M17.4 6 V16 M22.2 10 V16")
)

const fist = svg(
  outlined(
    `<rect x="7.5" y="11" width="4.8" height="9" rx="2.4"/>` +
      `<rect x="12" y="9.5" width="4.8" height="10" rx="2.4"/>` +
      `<rect x="16.8" y="9.5" width="4.8" height="10" rx="2.4"/>` +
      `<rect x="21.6" y="11" width="4.8" height="9" rx="2.4"/>` +
      `<path d="${PALM.replace("M10.5 17 H27.2", "M8 16 H26.4")}"/>`
  ) + lines("M12.2 13 V17 M16.9 12 V17 M21.7 13 V17")
)

/* ---- text, no, resize, move ---------------------------------------------------------------- */

const IBEAM = "M11 4.5 H21 M16 4.5 V27.5 M11 27.5 H21"
const text = svg(
  `<path d="${IBEAM}" fill="none" stroke="${INK}" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${IBEAM}" fill="none" stroke="${LIME}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`
)

const no = svg(
  `<circle cx="16" cy="16" r="9" fill="none" stroke="${INK}" stroke-width="5.4"/>` +
    `<circle cx="16" cy="16" r="9" fill="none" stroke="${LIME}" stroke-width="3"/>` +
    `<path d="M9.8 9.8 L22.2 22.2" stroke="${INK}" stroke-width="5.4" stroke-linecap="round"/>` +
    `<path d="M9.8 9.8 L22.2 22.2" stroke="#ef4444" stroke-width="3" stroke-linecap="round"/>`
)

const EW = "M2.5 16 L10 9.5 V13.7 H22 V9.5 L29.5 16 L22 22.5 V18.3 H10 V22.5 Z"
const ew = svg(outlined(`<path d="${EW}"/>`))
const ns = svg(`<g transform="rotate(90 16 16)">${outlined(`<path d="${EW}"/>`)}</g>`)

const MOVE =
  `<rect x="14.6" y="6" width="2.8" height="20" rx="1"/><rect x="6" y="14.6" width="20" height="2.8" rx="1"/>` +
  `<path d="M16 1.5 L20.8 7.2 H11.2 Z"/><path d="M16 30.5 L20.8 24.8 H11.2 Z"/>` +
  `<path d="M1.5 16 L7.2 11.2 V20.8 Z"/><path d="M30.5 16 L24.8 11.2 V20.8 Z"/>`
const move = svg(outlined(MOVE, 3))

/* ---- the set ------------------------------------------------------------------------------- */

export type CursorArt = { svg: string; x: number; y: number }

export const CURSORS = {
  /** default arrow */
  arrow: { svg: svg(arrowBody()), x: 6, y: 3 },
  /** pointing hand: links, buttons */
  pointer: { svg: pointer, x: 13, y: 4 },
  /** open hand */
  grab: { svg: open, x: 16, y: 16 },
  /** closed hand */
  grabbing: { svg: fist, x: 16, y: 16 },
  /** arrow + spinner: busy but usable */
  progress: {
    svg: svg(arrowBody("translate(1.2 0.6) scale(0.8)") + ring(24, 24, 5)),
    x: 6,
    y: 3,
  },
  /** spinner: waiting */
  wait: { svg: svg(ring(16, 16, 9)), x: 16, y: 16 },
  /** I-beam: text fields */
  text: { svg: text, x: 16, y: 16 },
  /** disabled */
  no: { svg: no, x: 16, y: 16 },
  ew: { svg: ew, x: 16, y: 16 },
  ns: { svg: ns, x: 16, y: 16 },
  move: { svg: move, x: 16, y: 16 },
} satisfies Record<string, CursorArt>

export type CursorName = keyof typeof CURSORS