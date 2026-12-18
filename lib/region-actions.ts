"use server"

import { revalidatePath } from "next/cache"
import { cookies } from "next/headers"

import { REGION_COOKIE } from "@/lib/countries"

/** Save the visitor's region choice. Pass `null` to go back to auto-detect. */
export async function setRegion(code: string | null) {
  const jar = await cookies()

  if (!code) {
    jar.delete(REGION_COOKIE)
  } else {
    const upper = code.toUpperCase()
    if (!/^[A-Z]{2}$/.test(upper)) return // ignore junk; unlisted countries are fine (USD fallback)
    jar.set(REGION_COOKIE, upper, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    })
  }

  revalidatePath("/", "layout") // re-render with the new region
}