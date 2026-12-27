import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { CustomSignUp } from "@/components/custom/auth/signup"
import { AuthShowcase } from "@/components/custom/auth/showcase"
import { AutoRegion } from "@/components/custom/AutoRegion"
import { DotGrid } from "@/components/custom/DotGrid"
import { detectGeo } from "@/lib/geo"
import { cn } from "@/lib/utils"

export const metadata = {
  title: "Create account · oneManage",
  description: "Start managing billing, expenses, and payouts with oneManage.",
}

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{ country?: string }>
}) {
  const { country } = await searchParams
  const geo = await detectGeo(country)
  const redirectUrl = process.env.DASH ?? "/dashboard"

  return (
    <div className="relative isolate flex min-h-dvh w-full flex-col overflow-x-clip bg-background text-foreground">
      {geo.source === "default" && <AutoRegion />}
      <DotGrid spacing={26} radius={190} accent="#c6f135" accentInk="#5f7d0a" />

      <header className="relative z-10 mx-auto flex w-full max-w-[1500px] items-center justify-between px-4 py-4 sm:px-6 md:py-5 lg:px-12">
        <Link
          href="/"
          className="font-[family-name:var(--font-manrope)] text-xl font-extrabold tracking-tight"
        >
          <span>one</span>
          <span className="text-[#c6f135]">Manage.</span>
        </Link>

        <Link
          href="/"
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border border-foreground/10 bg-foreground/[0.04] px-3.5 py-1.5",
            "font-[family-name:var(--font-manrope)] text-xs font-semibold text-foreground/80",
            "transition-colors hover:bg-foreground/[0.08] hover:text-foreground"
          )}
        >
          <ArrowLeft className="size-3.5" />
          Back to site
        </Link>
      </header>

      <main className="relative z-10 mx-auto grid w-full max-w-[1500px] flex-1 items-center gap-8 px-4 pt-2 pb-12 sm:px-6 [@media(min-width:64rem)_and_(min-height:50rem)]:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] [@media(min-width:64rem)_and_(min-height:50rem)]:gap-12 lg:px-12">
        <AuthShowcase
          geo={geo}
          titleStart="Everything you need to run"
          titleEnd="billing at one place."
          description="Set up your workspace in under a minute. Invite your team, connect your tools, and start tracking every payout right away."
        />

        {/* RIGHT SIDE: Custom Sign Up component only */}
        <div className="flex w-full justify-center [@media(min-width:64rem)_and_(min-height:50rem)]:justify-end">
          <CustomSignUp redirectUrl={redirectUrl} />
        </div>
      </main>
    </div>
  )
}