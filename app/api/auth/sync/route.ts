import { NextResponse } from "next/server";
import { syncCurrent } from "@/lib/api";
import { hasOrg } from "@/lib/sync";

export async function GET(req: Request) {
  const id = await syncCurrent();
  const path = !id ? "/sign-in" : (await hasOrg(id)) ? "/dashboard" : "/onboarding";
  return NextResponse.redirect(new URL(path, req.url));
}
export async function POST() {
  const id = await syncCurrent();
  return id ? Response.json({ hasOrg: await hasOrg(id) }) : Response.json({ error: "Sign in first" }, { status: 401 });
}
