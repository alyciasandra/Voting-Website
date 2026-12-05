"use client";
import { useState } from "react";

const links = [
  { href: "#home", label: "Home" },
  { href: "#projects", label: "Projects" },
  { href: "#results", label: "Voting Results" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 bg-cream/90 backdrop-blur border-b border-forest/5">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <a href="#home" className="font-serif text-2xl font-bold text-forest">
          Voting<span className="text-brand">.</span>Website
        </a>
        <ul className="hidden items-center gap-9 text-[11px] font-semibold uppercase tracking-[0.14em] md:flex">
          {links.map((l) => (
            <li key={l.href}><a href={l.href} className="transition hover:text-brand">{l.label}</a></li>
          ))}
        </ul>
        <button aria-label="Menu" onClick={() => setOpen(!open)} className="rounded-full border border-forest/20 p-2 md:hidden">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </nav>
      {open && (
        <ul className="space-y-1 border-t border-forest/5 px-5 pb-4 md:hidden">
          {links.map((l) => (
            <li key={l.href}><a href={l.href} onClick={() => setOpen(false)} className="block py-3 text-sm font-semibold">{l.label}</a></li>
          ))}
        </ul>
      )}
    </header>
  );
}
