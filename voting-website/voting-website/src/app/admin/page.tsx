"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Stats = { voters: number; last_vote: string | null; projects: { id: number; name: string; votes: number }[] };

export default function Admin() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [state, setState] = useState<"loading" | "login" | "denied" | "ok">("loading");
  const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [msg, setMsg] = useState("");

  async function load() {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session || session.user.is_anonymous) return setState("login");
    const { data, error } = await supabase.rpc("admin_stats");   // otorisasi dicek di database
    if (error) return setState("denied");
    setStats(data as Stats); setState("ok");
  }
  useEffect(() => {
    load();
    const t = setInterval(() => { if (document.visibilityState === "visible") load(); }, 5000);
    return () => clearInterval(t);
  }, []);

  async function login(e: React.FormEvent) {
    e.preventDefault(); setMsg("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setMsg(error.message); else load();
  }

  if (state === "loading") return <p className="p-10 text-center">Loading…</p>;
  if (state === "login" || state === "denied")
    return (
      <main className="grid min-h-screen place-items-center px-5">
        <form onSubmit={login} className="w-full max-w-sm space-y-4 rounded-3xl bg-white p-8 shadow-sm">
          <h1 className="font-serif text-2xl font-bold">Admin Login</h1>
          {state === "denied" && <p className="text-sm text-red-700">Akun ini tidak memiliki akses admin.</p>}
          <input className="w-full rounded-full border border-forest/20 px-5 py-3 text-sm" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input className="w-full rounded-full border border-forest/20 px-5 py-3 text-sm" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          {msg && <p className="text-sm text-red-700">{msg}</p>}
          <button className="pill w-full bg-forest text-cream">Masuk</button>
        </form>
      </main>
    );

  const total = stats!.projects.reduce((s, p) => s + p.votes, 0);
  const max = Math.max(1, ...stats!.projects.map((p) => p.votes));
  const lead = stats!.projects[0];
  return (
    <main className="mx-auto max-w-4xl space-y-6 px-5 py-10">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl font-bold">Admin Dashboard</h1>
        <button onClick={async () => { await supabase.auth.signOut(); location.href = "/"; }} className="pill border border-forest/30 px-5 py-2 text-xs">Keluar</button>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-white p-5"><p className="text-xs font-bold uppercase text-forest/60">Total Votes</p><p className="font-serif text-4xl font-bold">{total}</p></div>
        <div className="rounded-2xl bg-white p-5"><p className="text-xs font-bold uppercase text-forest/60">Voter Aktif</p><p className="font-serif text-4xl font-bold">{stats!.voters}</p></div>
        <div className="rounded-2xl bg-forest p-5 text-cream"><p className="text-xs font-bold uppercase text-cream/70">Memimpin</p><p className="font-serif text-2xl font-bold">{total ? lead.name : "—"}</p></div>
      </div>
      <div className="space-y-4 rounded-2xl bg-white p-6">
        <h2 className="font-semibold">Perbandingan Vote</h2>
        {stats!.projects.map((p, i) => (
          <div key={p.id}>
            <div className="flex justify-between text-sm"><span>{i + 1}. {p.name}</span><span>{p.votes} · {total ? ((p.votes / total) * 100).toFixed(1) : 0}%</span></div>
            <div className="mt-1 h-3 rounded-full bg-sage/60"><div className="h-full rounded-full bg-brand transition-all" style={{ width: `${(p.votes / max) * 100}%` }} /></div>
          </div>
        ))}
        <p className="pt-2 text-xs text-forest/60">Diperbarui otomatis tiap 5 detik. Vote terakhir: {stats!.last_vote ? new Date(stats!.last_vote).toLocaleString("id-ID") : "belum ada"}.</p>
      </div>
    </main>
  );
}
