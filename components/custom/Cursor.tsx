import { CURSORS, type CursorName } from "@/lib/cursors"

/** `url("data:image/svg+xml,…") x y`: a real cursor image plus its hotspot. */
const img = (name: CursorName) => {
  const c = CURSORS[name]
  return `url("data:image/svg+xml,${encodeURIComponent(c.svg)}") ${c.x} ${c.y}`
}

const VARS = (Object.keys(CURSORS) as CursorName[]).map((n) => `--om-cur-${n}: ${img(n)};`).join("\n  ")

const CSS = `
:root {
  ${VARS}
}

/* Only for devices with a real pointer; touch screens are left alone. */
@media (hover: hover) and (pointer: fine) {
  html, .cursor-default { cursor: var(--om-cur-arrow), default !important; }

  /* clickable things: pointing hand */
  a[href], button:not(:disabled), summary, select:not(:disabled), label[for],
  [role="button"]:not([aria-disabled="true"]), [role="tab"], [role="switch"], [role="link"],
  input[type="checkbox"]:not(:disabled), input[type="radio"]:not(:disabled), input[type="range"]:not(:disabled),
  input[type="submit"]:not(:disabled), input[type="button"]:not(:disabled), input[type="reset"]:not(:disabled),
  [data-cursor="pointer"], [data-cursor="hover"], .cursor-pointer { cursor: var(--om-cur-pointer), pointer !important; }

  /* typing */
  input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="file"]):not([type="color"]):not(:disabled),
  textarea:not(:disabled), [contenteditable=""], [contenteditable="true"], [data-cursor="text"], .cursor-text { cursor: var(--om-cur-text), text !important; }

  /* busy */
  [aria-busy="true"], .cursor-progress, [data-cursor="progress"] { cursor: var(--om-cur-progress), progress !important; }
  button[aria-busy="true"] { cursor: var(--om-cur-progress), progress !important; }
  .cursor-wait, [data-cursor="wait"] { cursor: var(--om-cur-wait), wait !important; }

  /* dragging and resizing */
  .cursor-grab, [data-cursor="grab"] { cursor: var(--om-cur-grab), grab !important; }
  .cursor-grabbing, [data-cursor="grabbing"], .cursor-grab:active, [data-cursor="grab"]:active { cursor: var(--om-cur-grabbing), grabbing !important; }
  .cursor-move, [data-cursor="move"] { cursor: var(--om-cur-move), move !important; }
  .cursor-ew-resize, .cursor-col-resize, [data-cursor="ew"] { cursor: var(--om-cur-ew), ew-resize !important; }
  .cursor-ns-resize, .cursor-row-resize, [data-cursor="ns"] { cursor: var(--om-cur-ns), ns-resize !important; }

  /* disabled (keep last so it wins) */
  :disabled, [aria-disabled="true"], .cursor-not-allowed, [data-cursor="no"] { cursor: var(--om-cur-no), not-allowed !important; }
}
`

/**
 * Custom cursor set (white + dark outline + the DotGrid's lime). It is plain CSS, no JavaScript:
 * the browser draws real cursors, so there is no lag. Mount once in app/layout.tsx, inside <body>.
 *
 * Automatic: links/buttons → pointing hand, text fields → I-beam, disabled → "no".
 * Tailwind's `cursor-*` utilities are mapped too, and you can also set `data-cursor` on any element:
 *   pointer | text | grab | grabbing | wait | progress | move | ew | ns | no
 */
export function Cursor() {
  // dangerouslySetInnerHTML: React would escape the quotes in the CSS (&quot;) and break the selectors
  return <style dangerouslySetInnerHTML={{ __html: CSS }} />
}