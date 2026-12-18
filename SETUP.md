# OneManage auth and database setup

1. Copy `.env.example` to `.env.local` and fill in Clerk's publishable and secret keys plus a Postgres `DATABASE_URL`.
2. In the Clerk Dashboard, enable Organizations for the application. The dashboard uses Clerk's `OrganizationSwitcher` and `OrganizationProfile` to create/select organizations and manage their settings.
3. Apply the schema with `pnpm db:generate` followed by `pnpm db:migrate`.
4. Add a Clerk webhook endpoint at `https://<your-domain>/api/webhooks/clerk`, set `CLERK_WEBHOOK_SIGNING_SECRET`, and subscribe to `user.created`, `user.updated`, `user.deleted`, `organization.created`, `organization.updated`, `organization.deleted`, `organizationMembership.created`, `organizationMembership.updated`, and `organizationMembership.deleted`.

Clerk remains the identity source of truth. The `users`, `organizations`, and `organization_members` tables cache Clerk IDs and the profile/membership fields needed by app queries. Webhook deliveries keep those rows current.
