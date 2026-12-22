// Everything the footer says and links to. Edit this file; Footer.tsx only renders it.
// `{tax}` in a label becomes "GST" in India and "VAT" / "Sales tax" / … elsewhere.

export type FooterLink = { label: string; href: string; external?: boolean }
export type FooterColumn = { title: string; links: FooterLink[] }
const auth = process.env.AUTH

export const FOOTER = {
  brandTagline: "Billing, expenses, payroll and stock in one place, so every number is already reconciled.",

  /** the call-to-action card above the links */
  cta: {
    title: "Ready for total clarity?",
    subtitle: "Start free in minutes. No card, no setup fees, and your data stays yours.",
    primary: { label: "Start free", href: {auth} },
    secondary: { label: "Talk to sales", href: "/contact" },
  },

  columns: [
    {
      title: "Product",
      links: [
        { label: "Features", href: "#product" },
        { label: "Modules", href: "#modules" },
        { label: "Pricing", href: "#pricing" },
        { label: "{tax} & taxes", href: "/product/taxes" },
        { label: "Changelog", href: "/changelog" },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About", href: "/about" },
        { label: "Careers", href: "/careers" },
        { label: "Blog", href: "/blog" },
        { label: "Contact", href: "/contact" },
      ],
    },
    {
      title: "Resources",
      links: [
        { label: "Help centre", href: "/help" },
        { label: "{tax} guide", href: "/guides/tax" },
        { label: "API docs", href: "/docs" },
        { label: "System status", href: "/status" },
      ],
    },
    {
      title: "Legal",
      links: [
        { label: "Privacy policy", href: "/privacy" },
        { label: "Terms of service", href: "/terms" },
        { label: "Security", href: "/security" },
        { label: "Cookies", href: "/cookies" },
      ],
    },
  ] satisfies FooterColumn[],

  socials: [
    { label: "X", href: "https://x.com/", external: true },
    { label: "LinkedIn", href: "https://linkedin.com/", external: true },
    { label: "Instagram", href: "https://instagram.com/", external: true },
    { label: "YouTube", href: "https://youtube.com/", external: true },
  ] satisfies FooterLink[],

  /** little "all good" pill next to the copyright; set to null to hide it */
  status: { label: "All systems normal", href: "/status" } as { label: string; href: string } | null,

  /** shown after the © year */
  legalName: "oneManage",
}
