// Next.js 16. On Next 15, rename this file to middleware.ts
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
const isPage = createRouteMatcher(["/dashboard(.*)", "/onboarding(.*)"]);
export default clerkMiddleware(async (auth, req) => { if (isPage(req)) await auth.protect(); });
export const config = { matcher: ["/((?!_next|.*\\..*).*)", "/(api|trpc)(.*)"] };
