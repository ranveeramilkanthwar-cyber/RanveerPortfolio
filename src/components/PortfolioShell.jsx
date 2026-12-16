"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Dashboards", href: "/#dashboards" },
  { label: "Projects", href: "/projects" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export default function PortfolioShell({ children }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen relative overflow-x-hidden">
      {/* Pastel Ambient Floating Clay Blobs */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-24 -left-20 w-96 h-96 rounded-full bg-sky-200/45 blur-3xl" />
        <div className="absolute top-1/3 -right-24 w-[28rem] h-[28rem] rounded-full bg-pink-200/40 blur-3xl" />
        <div className="absolute -bottom-24 left-1/3 w-96 h-96 rounded-full bg-emerald-200/40 blur-3xl" />
      </div>

      {/* Glassmorphic Sticky Navbar */}
      <header className="sticky top-4 z-50 px-4 sm:px-8">
        <nav
          aria-label="Main navigation"
          className="glass-nav max-w-6xl mx-auto rounded-2xl px-5 py-3.5 flex items-center justify-between gap-4"
        >
          <Link href="/" className="flex items-center gap-2.5 group">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-pink-500 text-white font-black text-base flex items-center justify-center shadow-md shadow-indigo-500/20">
              R
            </span>
            <div className="leading-tight">
              <span className="block font-black text-slate-900 tracking-tight text-sm sm:text-base">
                Ranveer Amilkanthwar
              </span>
              <span className="block text-[11px] font-semibold text-indigo-600">
                AI · 3D Games · Web · IoT
              </span>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-1.5">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                    active
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "text-slate-600 hover:text-indigo-700 hover:bg-white/70"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div className="hidden sm:flex items-center gap-2.5">
            <a
              href="https://ranveeramilkanthwar-cyber.github.io/ranveeramilkanthwar-cyber/"
              target="_blank"
              rel="noopener noreferrer"
              className="clay-btn-soft px-3.5 py-2 text-xs font-extrabold text-pink-600"
            >
              🧱 Brick Breaker
            </a>
            <a
              href="https://github.com/ranveeramilkanthwar-cyber"
              target="_blank"
              rel="noopener noreferrer"
              className="clay-btn-primary px-4 py-2 text-xs font-extrabold"
            >
              GitHub ↗
            </a>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="md:hidden clay-btn-soft px-3 py-2 text-xs font-bold"
            aria-label="Toggle Menu"
          >
            {menuOpen ? "Close" : "Menu"}
          </button>
        </nav>

        {menuOpen && (
          <div className="md:hidden clay-card max-w-6xl mx-auto mt-2 p-4 flex flex-col gap-2">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="px-4 py-2.5 rounded-xl text-sm font-bold text-slate-800 hover:bg-white/80"
              >
                {item.label}
              </Link>
            ))}
            <a
              href="https://ranveeramilkanthwar-cyber.github.io/ranveeramilkanthwar-cyber/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-xl text-sm font-extrabold text-pink-600 bg-pink-50/80"
            >
              🧱 Play Brick Breaker ↗
            </a>
          </div>
        )}
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-8 pt-10 pb-20">{children}</main>

      <footer className="max-w-6xl mx-auto px-4 sm:px-8 pb-10">
        <div className="clay-card p-7 sm:p-9 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <span className="clay-pill px-3 py-1 text-[11px] font-extrabold text-indigo-700 inline-block mb-2">
              AUTO-SYNCED WITH GITHUB
            </span>
            <h2 className="text-2xl font-black text-slate-900">Ranveer Amilkanthwar</h2>
            <p className="text-sm text-slate-600 mt-1">
              Creative Developer building AI tools, WebGL 3D games, and Arduino IoT hardware in India.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 text-xs font-extrabold">
            <a
              href="https://github.com/ranveeramilkanthwar-cyber"
              target="_blank"
              rel="noopener noreferrer"
              className="clay-btn-soft px-4 py-2.5"
            >
              GitHub ↗
            </a>
            <a
              href="https://ranveeramilkanthwar-cyber.github.io/ranveeramilkanthwar-cyber/"
              target="_blank"
              rel="noopener noreferrer"
              className="clay-btn-soft px-4 py-2.5 text-pink-600"
            >
              Brick Breaker ↗
            </a>
            <a
              href="https://ranveeramilkanthwar-cyber.github.io/sheetflow-pro/"
              target="_blank"
              rel="noopener noreferrer"
              className="clay-btn-soft px-4 py-2.5 text-sky-700"
            >
              SheetFlow Pro ↗
            </a>
            <a
              href="https://3d-battel.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="clay-btn-soft px-4 py-2.5 text-emerald-700"
            >
              3D Battel ↗
            </a>
            <a
              href="mailto:ranveeramilkanthwar@gmail.com"
              className="clay-btn-primary px-4 py-2.5"
            >
              Email Me
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
