import Link from "next/link"

import { MobileNav } from "@/components/custom/MobileNav"
import { RegionSwitcher } from "@/components/custom/RegionSwitcher"
import type { Geo } from "@/lib/geo"
import { UserButton } from "@clerk/nextjs";

const links = [
  { label: "Product", href: "#product" },
  { label: "Modules", href: "#modules" },
  { label: "Workflow", href: "#workflow" },
  { label: "Pricing", href: "#pricing" },
]

export default function Navbar({ geo }: { geo: Geo }) {
  return (
    <header className="w-full px-4 py-4 sm:px-6 md:py-5 lg:px-12 xl:px-24">
      {/* 2 columns (logo | actions) below md, 3 columns (logo | pill | actions) from md up */}
      <div className="mx-auto grid max-w-[1600px] grid-cols-[1fr_auto] items-center gap-3 md:grid-cols-[1fr_auto_1fr] lg:px-4">
        {/* Logo */}
        <Link
          href="/"
          className="text-foreground justify-self-start font-[family-name:var(--font-manrope)] text-xl font-extrabold tracking-tight"
        >
          <span>one</span>
          <span className="text-[#c6f135]">Manage.</span>
        </Link>

        {/* Centre pill (md and up) */}
        <nav className="bg-foreground/[0.15] col-start-2 row-start-1 hidden items-center gap-1 rounded-lg p-1 md:flex">
          {links.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-foreground/80 hover:text-foreground hover:bg-foreground/[0.06] rounded-md px-3 py-2 font-[family-name:var(--font-manrope)] text-sm font-semibold transition-colors lg:px-4 lg:text-[15px]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Region + CTA + mobile menu */}
        <div className="flex items-center gap-2 justify-self-end sm:gap-3 md:col-start-3 md:row-start-1">
          <RegionSwitcher geo={geo} />

          {/* Clerk-backed: sign in / start free when signed out, avatar menu when signed in */}
          <UserButton />

          <MobileNav links={links} />
        </div>
      </div>
    </header>
  )
}

// Also available as a named import: import { Navbar } from "@/components/custom/Navbar"
export { Navbar }