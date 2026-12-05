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
      </div>
    </section>
  );
}
