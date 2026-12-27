"use client"

import { Loader2 } from "lucide-react"

export type OAuthStrategy = "oauth_google"

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.5-1.14 2.77-2.4 3.62v3.01h3.88c2.27-2.09 3.54-5.17 3.54-9.77Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.94-2.91l-3.88-3.01c-1.08.72-2.45 1.16-4.06 1.16-3.12 0-5.77-2.11-6.72-4.96H1.26v3.1C3.24 21.22 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.28V6.62H1.26A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.26 5.38l4.02-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.94 1.19 15.24 0 12 0 7.31 0 3.24 2.78 1.26 6.62l4.02 3.1c.95-2.85 3.6-4.97 6.72-4.97Z"
      />
    </svg>
  )
}

export function SocialButtons({
  disabled,
  busy,
  onSelect,
}: {
  disabled: boolean
  busy: string | null
  onSelect: (strategy: OAuthStrategy) => void
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onSelect("oauth_google")}
      className="inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-foreground/15 bg-foreground/[0.04] px-4 font-[family-name:var(--font-manrope)] text-sm font-semibold text-foreground transition-colors hover:bg-foreground/[0.08] disabled:cursor-not-allowed disabled:opacity-60"
    >
      {busy === "oauth_google" ? <Loader2 className="size-4 animate-spin" /> : <GoogleIcon className="size-4" />}
      Continue with Google
    </button>
  )
}
