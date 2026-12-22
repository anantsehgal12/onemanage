import { AutoRegion } from "@/components/custom/AutoRegion"
import { DotGrid } from "@/components/custom/DotGrid"
import { Features } from "@/components/custom/Features";
import { Footer } from "@/components/custom/Footer";
import { Hero } from "@/components/custom/Hero"
import { Workflow } from "@/components/custom/Workflow";
import Navbar from "@/components/custom/Navbar"
import { Pricing } from "@/components/custom/Pricing";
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
        <Features geo={geo}/>
        <Workflow geo={geo} />
        <Pricing geo={geo}/>
        <Footer geo={geo}/>
      </div>
    </main>
  )
}