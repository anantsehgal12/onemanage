import type { ComponentProps } from "react"
import type { ClerkProvider } from "@clerk/nextjs"

type Appearance = NonNullable<ComponentProps<typeof ClerkProvider>["appearance"]>
/**
 * Theme-adaptive Clerk appearance matching the oneManage design system:
 * - Lime accent: #c6f135
 * - Uses semantic CSS vars so light & dark mode switch automatically
 * - Rounded-3xl frosted card + Manrope typography
 */
export const oneManageClerkAppearance: Appearance = {
    options: {
    socialButtonsPlacement: "top",
    socialButtonsVariant: "blockButton",
    showOptionalFields: false,
    privacyPageUrl: "/privacy",
    termsPageUrl: "/terms",
  },
  variables: {
    colorPrimary: "#c6f135",
    colorPrimaryForeground: "#000000",
    colorBackground: "transparent",
    colorForeground: "var(--foreground)",
    colorMutedForeground: "var(--muted-foreground)",
    colorInput: "color-mix(in oklab, var(--foreground) 4%, transparent)",
    colorInputForeground: "var(--foreground)",
    colorDanger: "#ef4444",
    colorSuccess: "#22c55e",
    fontFamily: "var(--font-manrope), sans-serif",
    borderRadius: "0.75rem",
  },
  elements: {
    rootBox: "w-full",
    cardBox:
      "w-full shadow-[0_24px_60px_-32px_rgba(0,0,0,0.45)] rounded-3xl border border-foreground/10 bg-card/90 backdrop-blur-md dark:bg-neutral-900/75 overflow-hidden",
    card: "bg-transparent shadow-none border-0 p-5 sm:p-7 gap-5",
    header: "hidden", // We render our crisp custom heading inside AuthShell
    socialButtonsBlockButton:
      "h-11 rounded-xl border border-foreground/12 bg-foreground/[0.04] text-foreground hover:bg-foreground/[0.08] transition-colors font-semibold text-sm shadow-none",
    socialButtonsBlockButtonText: "font-semibold text-foreground",
    dividerLine: "bg-foreground/12",
    dividerText: "text-muted-foreground text-xs uppercase tracking-wider",
    formFieldLabel: "text-xs font-semibold text-foreground/90 mb-1.5",
    formFieldInput:
      "h-11 rounded-xl border border-foreground/12 bg-foreground/[0.04] text-foreground placeholder:text-muted-foreground/70 focus:border-[#c6f135] focus:ring-2 focus:ring-[#c6f135]/30 transition-all shadow-none",
    formButtonPrimary:
      "h-11 rounded-xl bg-[#c6f135] hover:bg-[#b8e32a] text-black font-bold tracking-tight transition-all shadow-none active:scale-[0.98]",
    footer:
      "bg-foreground/[0.03] border-t border-foreground/10 px-6 py-4",
    footerActionText: "text-muted-foreground text-sm",
    footerActionLink:
      "text-foreground font-bold underline decoration-[#c6f135] decoration-2 underline-offset-4 hover:text-[#5f7d0a] dark:hover:text-[#c6f135]",
    identityPreview:
      "rounded-xl border border-foreground/10 bg-foreground/[0.04]",
    identityPreviewText: "text-foreground font-medium",
    identityPreviewEditButton: "text-foreground hover:text-[#5f7d0a] dark:hover:text-[#c6f135]",
    formFieldSuccessText: "text-emerald-500 text-xs",
    formFieldErrorText: "text-red-500 text-xs",
    alert: "rounded-xl border border-red-500/20 bg-red-500/10 text-red-600 dark:text-red-400 text-xs",
    otpCodeFieldInput:
      "h-12 w-10 sm:w-12 rounded-xl border border-foreground/15 bg-foreground/[0.04] text-foreground font-bold text-lg focus:border-[#c6f135] focus:ring-2 focus:ring-[#c6f135]/30",
    formResendCodeLink:
      "text-foreground font-semibold underline decoration-[#c6f135] underline-offset-2",
  },
}
