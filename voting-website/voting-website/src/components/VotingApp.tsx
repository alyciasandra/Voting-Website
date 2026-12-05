"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ensureAnonSession, supabase, type Project } from "@/lib/supabase";

function Cover({ p }: { p: Project }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl bg-sage">
      {p.image_url && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={p.image_url} alt={`Tampilan website ${p.name}`} loading="lazy" onError={() => setFailed(true)}
          className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.04]" />
      ) : (
        <div className="grid h-full place-items-center font-serif text-4xl font-bold text-forest/40">{p.name}</div>
      )}
    </div>
  );
}

export default function VotingApp() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [myVote, setMyVote] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProjects = useCallback(async () => {
    const { data, error } = await supabase.from("projects").select("*").order("sort_order");
    if (error) throw error;
    setProjects(data as Project[]);
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        await ensureAnonSession();
        const [, mine] = await Promise.all([loadProjects(), supabase.from("votes").select("project_id").maybeSingle()]);
        if (alive) setMyVote(mine.data?.project_id ?? null);
      } catch (e: any) { if (alive) setError(e.message ?? "Gagal memuat data"); }
      finally { if (alive) setLoading(false); }
    })();

    const ch = supabase.channel("projects-live")
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "projects" }, (payload) => {
        const row = payload.new as Project;
        setProjects((prev) => prev.map((p) => (p.id === row.id ? { ...p, vote_count: row.vote_count } : p)));
      }).subscribe();
    return () => { alive = false; supabase.removeChannel(ch); };
  }, [loadProjects]);

  async function vote(id: number) {
    if (busy) return;                       // cegah double-click
    setBusy(true); setError(null);
    const { data, error } = await supabase.rpc("toggle_vote", { p_project_id: id });
    if (error) setError("Vote gagal disimpan. Coba lagi.");
    else setMyVote(data as number | null);
    await loadProjects().catch(() => {});
    setBusy(false);
  }

  const total = useMemo(() => projects.reduce((s, p) => s + p.vote_count, 0), [projects]);
  const ranked = useMemo(() => [...projects].sort((a, b) => b.vote_count - a.vote_count || a.sort_order - b.sort_order), [projects]);
  const top = ranked[0]?.vote_count ?? 0;
  const leaders = total > 0 ? ranked.filter((p) => p.vote_count === top) : [];

  return (
    <>
      {/* PROJECTS */}
      <section id="projects" className="mx-auto mt-16 max-w-6xl px-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-serif text-3xl font-bold sm:text-4xl">Explore the Projects</h2>
            <p className="mt-2 text-sm text-forest/70">Discover each project and choose the website you like the most.</p>
          </div>
          <a href="#results" className="pill border border-forest/30 px-5 py-2 text-xs hover:bg-forest hover:text-cream">View Results</a>
        </div>

        {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {loading && Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-96 animate-pulse rounded-3xl bg-peach/40" />)}
          {projects.map((p) => {
            const voted = myVote === p.id;
            return (
              <article key={p.id} className={`group flex flex-col rounded-3xl bg-white p-3 shadow-sm transition hover:shadow-md ${voted ? "ring-2 ring-brand" : ""}`}>
                <Cover p={p} />
                <div className="flex flex-1 flex-col px-2 pb-2 pt-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-serif text-xl font-bold">{p.name}</h3>
                    <span className="shrink-0 rounded-full bg-peach px-3 py-1 text-xs font-bold text-brand">
                      {p.vote_count} {p.vote_count === 1 ? "Vote" : "Votes"}
                    </span>
                  </div>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-forest/75">{p.description}</p>
                  <div className="mt-5 flex items-center justify-between gap-3">
                    <button onClick={() => vote(p.id)} disabled={busy || loading} aria-pressed={voted}
                      className={`pill flex-1 disabled:opacity-60 ${voted ? "bg-brand text-white" : "bg-forest text-cream hover:bg-forest/90"}`}>
                      {busy ? "Saving…" : voted ? "✓ Voted" : "Vote for This Website"}
                    </button>
                    <a href={p.website_url} target="_blank" rel="noopener noreferrer"
                      className="whitespace-nowrap text-xs font-bold text-forest underline-offset-4 hover:text-brand hover:underline">
                      Visit Website ↗
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* RESULTS */}
      <section id="results" className="mx-auto mt-24 max-w-6xl px-5">
        <div className="rounded-[2rem] bg-peach px-6 py-12 sm:px-12">
          <h2 className="font-serif text-3xl font-bold sm:text-4xl">Live Voting Results</h2>
          <p className="mt-2 text-sm text-forest/70">See which project is currently leading the votes.</p>

          {total === 0 ? (
            <p className="mt-10 rounded-2xl bg-cream/70 py-12 text-center font-semibold">No votes yet. Be the first to vote!</p>
          ) : (
            <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.6fr]">
              <div className="space-y-4">
                <div className="rounded-2xl bg-cream p-6">
                  <p className="text-xs font-bold uppercase tracking-widest text-forest/60">Total Votes</p>
                  <p className="mt-1 font-serif text-5xl font-bold">{total}</p>
                </div>
                <div className="rounded-2xl bg-forest p-6 text-cream">
                  <span className="rounded-full bg-brand px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white">
                    {leaders.length > 1 ? "Tie" : "Most Voted"}
                  </span>
                  <p className="mt-3 font-serif text-2xl font-bold">{leaders.map((l) => l.name).join(" & ")}</p>
                  <p className="text-sm text-cream/70">{top} votes{leaders.length > 1 ? " each" : ""}</p>
                </div>
              </div>

              <ol className="space-y-3 rounded-2xl bg-cream p-6">
                {ranked.map((p, i) => {
                  const pct = (p.vote_count / total) * 100;
                  return (
                    <li key={p.id}>
                      <div className="flex items-baseline justify-between text-sm">
                        <span className="font-semibold"><span className="mr-2 text-brand">{i + 1}.</span>{p.name}</span>
                        <span className="text-forest/70">{p.vote_count} votes · {pct.toFixed(1)}%</span>
                      </div>
                      <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-sage/60">
                        <div className="h-full rounded-full bg-brand transition-all duration-700" style={{ width: `${pct}%` }} />
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
