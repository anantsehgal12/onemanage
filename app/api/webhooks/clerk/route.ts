import { verifyWebhook } from "@clerk/nextjs/webhooks";
import type { NextRequest } from "next/server";
import { syncUser, removeUser } from "@/lib/sync";

export async function POST(req: NextRequest) {
  let e;
  try { e = await verifyWebhook(req); } catch { return new Response("Bad signature", { status: 400 }); }
  if (e.type === "user.created" || e.type === "user.updated") {
    const d = e.data;
    const email = d.email_addresses.find((a) => a.id === d.primary_email_address_id)?.email_address ?? null;
    await syncUser({ id: d.id, email, firstName: d.first_name, lastName: d.last_name, imageUrl: d.image_url });
  }
  if (e.type === "user.deleted" && e.data.id) await removeUser(e.data.id);
  return new Response("ok");
}
