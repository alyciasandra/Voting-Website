const features = [
  { t: "Satu Vote Aktif", d: "Pilih favoritmu, bisa diganti kapan saja", i: "M5 13l4 4L19 7" },
  { t: "Tanpa Login", d: "Identitas anonim aman lewat Supabase", i: "M12 11a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0" },
  { t: "Hasil Real-Time", d: "Peringkat berubah saat vote masuk", i: "M3 17l6-6 4 4 8-8" },
  { t: "Tersimpan Permanen", d: "Data aman di database PostgreSQL", i: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6" },
];

export default function Hero() {
  return (
    <section id="home" className="mx-auto max-w-6xl px-5 pt-5">
      <div className="relative overflow-hidden rounded-[2rem] bg-peach px-8 py-14 sm:px-14 md:py-20">
        <div className="absolute -bottom-24 -right-16 h-80 w-[28rem] rounded-full bg-sage/70" />
        <div className="absolute right-10 top-8 hidden h-3 w-3 rounded-full bg-brand md:block" />
        <div className="relative max-w-xl">
          <h1 className="font-serif text-4xl font-bold leading-[1.1] sm:text-5xl md:text-6xl">
            Which Website <span className="text-brand">Deserves</span> Your Vote?
          </h1>
          <p className="mt-6 max-w-md text-sm leading-relaxed text-forest/80 sm:text-base">
            Explore five creative websites, discover their unique ideas, and vote for your favorite project.
          </p>
          <a href="#projects" className="pill mt-8 bg-forest text-cream hover:bg-forest/90">Explore Projects <span>→</span></a>
        </div>
        <div className="relative mt-10 flex gap-3 md:absolute md:right-12 md:top-1/2 md:mt-0 md:-translate-y-1/2 md:flex-col">
          {["Loka", "Kala", "Bookita"].map((n, i) => (
            <div key={n} className={`rounded-2xl bg-cream px-5 py-3 text-sm font-semibold shadow-sm ${i === 1 ? "md:-translate-x-6" : ""}`}>
              <span className="mr-2 inline-block h-2 w-2 rounded-full bg-brand" />{n}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {features.map((f) => (
          <div key={f.t} className="flex items-center gap-3 rounded-2xl bg-peach/40 px-4 py-4">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-cream text-brand">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={f.i} /></svg>
            </span>
            <div><p className="text-xs font-bold uppercase tracking-wide">{f.t}</p><p className="text-[11px] text-forest/70">{f.d}</p></div>
          </div>
        ))}
      </div>
    </section>
  );
}
