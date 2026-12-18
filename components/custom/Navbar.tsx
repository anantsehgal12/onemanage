import Link from "next/link"

import { RegionSwitcher } from "@/components/custom/RegionSwitcher"
import { Button } from "@/components/ui/button"
import type { Geo } from "@/lib/geo"

const links = [
  { label: "Product", href: "#product" },
  { label: "Modules", href: "#modules" },
  { label: "Workflow", href: "#workflow" },
  { label: "Pricing", href: "#pricing" },
]

export default function Navbar({ geo }: { geo: Geo }) {
  return (
    <header className="w-full py-5 px-25">
      <div className="mx-auto grid grid-cols-[1fr_auto_1fr] items-center px-6 md:px-10">
        {/* Logo */}
        <Link
          href="/"
          className="text-foreground justify-self-start font-[family-name:var(--font-manrope)]  text-xl font-extrabold tracking-tight"
        >
          <span>one</span><span className="text-[#c6f135]">Manage.</span>
        </Link>

        {/* Centre pill */}
        <nav className="bg-foreground/[0.15] hidden items-center gap-1 rounded-lg p-1 md:flex">
          {links.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-foreground/80 font-semibold font-[family-name:var(--font-manrope)]  hover:text-foreground hover:bg-foreground/[0.06] rounded-md px-4 py-2 text-[15px] transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Region + CTA */}
        <div className="col-start-3 flex items-center gap-3 justify-self-end">
          <RegionSwitcher geo={geo} />

          <Button
            asChild
            className="rounded-md bg-[#c6f135] px-5 font-[family-name:var(--font-manrope)] font-bold tracking-tight !text-black hover:bg-[#b8e32a]"
          >
            <Link href="/sign-up">Start free</Link>
          </Button>
        </div>
      </div>
    </header>
  )
}