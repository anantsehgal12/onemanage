import { verifyWebhook, type WebhookEvent } from "@clerk/nextjs/webhooks";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { organizationMembers, organizations, users } from "@/db/schema";

export async function POST(request: Request) {
  let event: WebhookEvent;

  try {
    event = await verifyWebhook(request);
  } catch {
    return new Response("Invalid Clerk webhook signature", { status: 400 });
  }

  try {
    const db = getDb();

    if (event.type === "user.created" || event.type === "user.updated") {
      const user = event.data;
      const primaryEmail = user.email_addresses.find(
        (email) => email.id === user.primary_email_address_id,
      )?.email_address;

      await db
        .insert(users)
        .values({
          id: user.id,
          email: primaryEmail ?? null,
          firstName: user.first_name,
          lastName: user.last_name,
          imageUrl: user.image_url,
        })
        .onConflictDoUpdate({
          target: users.id,
          set: {
            email: primaryEmail ?? null,
            firstName: user.first_name,
            lastName: user.last_name,
            imageUrl: user.image_url,
            updatedAt: new Date(),
          },
        });
    } else if (event.type === "user.deleted") {
      await db.delete(users).where(eq(users.id, event.data.id!));
    } else if (event.type === "organization.created" || event.type === "organization.updated") {
      const organization = event.data;

      await db
        .insert(organizations)
        .values({
          id: organization.id,
          name: organization.name,
          slug: organization.slug,
          imageUrl: organization.image_url,
        })
        .onConflictDoUpdate({
          target: organizations.id,
          set: {
            name: organization.name,
            slug: organization.slug,
            imageUrl: organization.image_url,
            updatedAt: new Date(),
          },
        });
    } else if (event.type === "organization.deleted") {
      await db.delete(organizations).where(eq(organizations.id, event.data.id!));
    } else if (
      event.type === "organizationMembership.created" ||
      event.type === "organizationMembership.updated"
    ) {
      const membership = event.data;
      const organizationId = membership.organization.id;
      const userId = membership.public_user_data.user_id;

      // Membership events carry enough data to tolerate delivery before the
      // corresponding user.created or organization.created event.
      await db
        .insert(organizations)
        .values({
          id: organizationId,
          name: membership.organization.name,
          slug: membership.organization.slug,
          imageUrl: membership.organization.image_url,
        })
        .onConflictDoNothing();
      await db
        .insert(users)
        .values({
          id: userId,
          email: null,
          firstName: membership.public_user_data.first_name,
          lastName: membership.public_user_data.last_name,
          imageUrl: membership.public_user_data.image_url,
        })
        .onConflictDoNothing();

      await db
        .insert(organizationMembers)
        .values({ organizationId, userId, role: membership.role })
        .onConflictDoUpdate({
          target: [organizationMembers.organizationId, organizationMembers.userId],
          set: { role: membership.role },
        });
    } else if (event.type === "organizationMembership.deleted") {
      const membership = event.data;
      await db
        .delete(organizationMembers)
        .where(
          and(
            eq(organizationMembers.organizationId, membership.organization.id),
            eq(organizationMembers.userId, membership.public_user_data.user_id),
          ),
        );
    }

    return Response.json({ received: true });
  } catch (error) {
    console.error("Failed to sync Clerk webhook to Postgres", error);
    return new Response("Clerk webhook processing failed", { status: 500 });
  }
}
