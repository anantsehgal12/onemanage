import { AutoRegion } from "@/components/custom/AutoRegion"
import { DotGrid } from "@/components/custom/DotGrid"
import { Hero } from "@/components/custom/Hero"
import Navbar from "@/components/custom/Navbar"
import { detectGeo } from "@/lib/geo"

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ country?: string }>
}) {
  // ?country=US lets you test other regions locally
  const { country } = await searchParams
  const geo = await detectGeo(country)

  return (
    <main>
      <div className="relative isolate overflow-hidden">
        {geo.source === "default" && <AutoRegion />}
        <DotGrid />
        <Navbar geo={geo} />
        <Hero geo={geo} />
      </div>
    </main>
  )
}