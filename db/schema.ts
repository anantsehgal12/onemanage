import { pgTable, text, timestamp, primaryKey, jsonb, index } from "drizzle-orm/pg-core";
const ts = (n: string) => timestamp(n, { withTimezone: true }).notNull().defaultNow();

export const users = pgTable("users", {
  id: text("id").primaryKey(), // Clerk user ID
  email: text("email"), firstName: text("first_name"), lastName: text("last_name"), imageUrl: text("image_url"),
  createdAt: ts("created_at"), updatedAt: ts("updated_at"),
});
export const organizations = pgTable("organizations", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(),
  onboardedAt: timestamp("onboarded_at", { withTimezone: true }),
  createdAt: ts("created_at"), updatedAt: ts("updated_at"),
});
const orgId = () => text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" });
export const orgDetails = pgTable("org_details", {
  organizationId: orgId().primaryKey(),
  industry: text("industry"), teamSize: text("team_size"), website: text("website"),
  phone: text("phone"), address: text("address"),
  timezone: text("timezone").notNull().default("Asia/Kolkata"),
  currency: text("currency").notNull().default("INR"),
  settings: jsonb("settings").$type<Record<string, unknown>>().notNull().default({}),
  integrations: jsonb("integrations").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: ts("created_at"), updatedAt: ts("updated_at"),
});
export const organizationMembers = pgTable("organization_members", {
  organizationId: orgId(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  role: text("role").notNull().default("member"), // owner | admin | member
  createdAt: ts("created_at"),
}, (t) => [primaryKey({ columns: [t.organizationId, t.userId] }), index("members_user_idx").on(t.userId)]);
