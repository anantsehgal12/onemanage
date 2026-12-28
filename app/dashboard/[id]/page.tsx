"use client";
import { use, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { card, input, outline, primary } from "@/lib/ui";

const fields = ["industry", "teamSize", "website", "phone", "address", "timezone", "currency"];
const label = (k: string) => k === "teamSize" ? "Team size" : k[0].toUpperCase() + k.slice(1);

export default function Manage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const base = `/api/organizations/${id}`;
  const router = useRouter();
  const [v, setV] = useState<any>(null);
  const [members, setMembers] = useState<any[]>([]);
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [confirm, setConfirm] = useState(false);

  const load = useCallback(async () => {
    const res = await Promise.all([base, `${base}/details`, `${base}/members`].map((u) => fetch(u)));
    if (res.some((r) => !r.ok)) return setMsg("Couldn't load this organisation");
    const [org, det, mem] = await Promise.all(res.map((r) => r.json()));
    setV({ ...det, name: org.name }); setMembers(mem);
  }, [base]);
  useEffect(() => { load(); }, [load]);

  async function call(url: string, method: string, body?: object, done = "Saved") {
    const r = await fetch(url, { method, body: body && JSON.stringify(body) });
    setMsg(r.ok ? done : (await r.json()).error);
    if (r.ok) router.refresh();
    return r.ok;
  }
  const member = async (method: string, body: object) => { if (await call(`${base}/members`, method, body)) load(); };

  if (!v) return <p className="text-muted-foreground">{msg || "Loading…"}</p>;
  return (
    <>
      <h1 className="text-2xl font-extrabold tracking-tight">{v.name}</h1>
      <p role="status" className="min-h-6 py-1 text-sm text-muted-foreground">{msg}</p>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <form className={card} onSubmit={async (e) => {
          e.preventDefault();
          if (await call(base, "PATCH", { name: v.name })) await call(`${base}/details`, "PATCH", Object.fromEntries(fields.map((k) => [k, v[k] ?? ""])));
        }}>
          <h2 className="mb-4 font-bold">Details</h2>
          <div className="grid gap-4">
            {["name", ...fields].map((k) => (
              <label key={k} className="text-sm font-semibold">{label(k)}
                <input className={input} value={v[k] ?? ""} onChange={(e) => setV({ ...v, [k]: e.target.value })} />
              </label>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <button className={primary}>Save changes</button>
            <button type="button" className={outline} onClick={async () => { if (await call(`${base}/details`, "DELETE", undefined, "Details cleared")) load(); }}>Clear details</button>
          </div>
        </form>
        <div className="grid gap-6">
          <section className={card}>
            <h2 className="mb-2 font-bold">Members</h2>
            <ul className="divide-y divide-border">
              {members.map((p) => (
                <li key={p.userId} className="flex flex-wrap items-center gap-2 py-3">
                  <span className="min-w-0 flex-1 truncate">{p.name || p.email}</span>
                  <select aria-label="Role" className="h-10 rounded-lg border border-input bg-background px-2 text-sm" value={p.role} onChange={(e) => member("PATCH", { userId: p.userId, role: e.target.value })}>
                    <option>owner</option><option>admin</option><option>member</option>
                  </select>
                  <button className={outline} onClick={() => member("DELETE", { userId: p.userId })}>Remove</button>
                </li>
              ))}
            </ul>
            <label className="mt-3 block text-sm font-semibold">Add by email
              <input className={input} type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </label>
            <button className={`${primary} mt-3`} onClick={() => member("POST", { email })}>Add member</button>
          </section>
          <section className={card}>
            <h2 className="font-bold">Delete organisation</h2>
            <p className="my-2 text-sm text-muted-foreground">This removes its details and members. It can’t be undone.</p>
            <button className="h-10 cursor-pointer rounded-lg bg-destructive px-4 text-sm font-bold text-white" onClick={async () => {
              if (!confirm) return setConfirm(true);
              if (await call(base, "DELETE")) router.replace("/dashboard");
            }}>{confirm ? "Yes, delete permanently" : "Delete organisation"}</button>
          </section>
        </div>
      </div>
    </>
  );
}