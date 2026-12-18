import { OrganizationProfile } from "@clerk/nextjs";

export default function OrganizationSettingsPage() {
  return (
    <main className="min-h-screen bg-muted/20 p-6 md:p-10">
      <div className="mx-auto max-w-5xl">
        <h1 className="mb-6 text-2xl font-semibold tracking-tight">Organization settings</h1>
        <OrganizationProfile routing="hash" />
      </div>
    </main>
  );
}
