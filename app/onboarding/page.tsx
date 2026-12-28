"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { card, input, outline, primary } from "@/lib/ui";

const steps = [
  { title: "Name your organisation", fields: [["name", "Organisation name"]] },
  { title: "What do you do?", fields: [["industry", "Industry"], ["teamSize", "Team size"]] },
  { title: "Where can people reach you?", fields: [["website", "Website"], ["phone", "Phone"], ["address", "Address"]] },
];

export default function Onboarding() {
  const router = useRouter();
  const [i, setI] = useState(0);
  const [v, setV] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const last = i === steps.length - 1;

  async function next(e: React.FormEvent) {
    e.preventDefault();
    if (!v.name?.trim()) return setError("Enter an organisation name");
    setError("");
    if (!last) return setI(i + 1);
    setBusy(true);
    const r = await fetch("/api/organizations", { method: "POST", body: JSON.stringify(v) }).catch(() => null);
    if (r?.ok) return router.replace("/dashboard");
    setBusy(false);
    setError("Couldn't save. Check your connection and try again.");
  }

  return (
    <main className="grid min-h-screen place-items-center bg-muted p-5 text-foreground">
      <div className="w-full max-w-md">
        <div className="mb-5 flex gap-2" role="img" aria-label={`Step ${i + 1} of ${steps.length}`}>
          {steps.map((s, n) => <span key={s.title} className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${n <= i ? "bg-[#c6f135]" : "bg-border"}`} />)}
        </div>
        <form onSubmit={next} className={`${card} shadow-sm`}>
          <div key={i} className="grid gap-4 transition duration-500 starting:translate-x-6 starting:opacity-0 motion-reduce:transition-none">
            <h1 className="text-2xl font-extrabold tracking-tight">{steps[i].title}</h1>
            {steps[i].fields.map(([k, label], n) => (
              <label key={k} className="text-sm font-semibold">{label}{k !== "name" && " (optional)"}
                <input className={input} autoFocus={n === 0} value={v[k] ?? ""} onChange={(e) => setV({ ...v, [k]: e.target.value })} />
              </label>
            ))}
          </div>
          <p role="alert" className="min-h-6 pt-2 text-sm text-destructive">{error}</p>
          <div className="mt-2 flex justify-between gap-2">
            {i > 0 ? <button type="button" className={outline} onClick={() => setI(i - 1)}>Back</button> : <span />}
            <button className={primary} disabled={busy}>{busy ? "Creating…" : last ? "Create organisation" : "Continue"}</button>
          </div>
        </form>
      </div>
    </main>
  );
}