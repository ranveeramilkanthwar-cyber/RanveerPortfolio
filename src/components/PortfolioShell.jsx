"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Cursor from "./Cursor";

const VideoScrub = dynamic(() => import("./VideoScrub"), { ssr: false });

gsap.registerPlugin(ScrollTrigger);

const NAV_LINKS = [
  { label: "Overview", href: "/" },
  { label: "Projects", href: "/projects" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export default function PortfolioShell({ children }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      wheelMultiplier: 1,
    });
    window.__portfolioLenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      if (window.__portfolioLenis === lenis) delete window.__portfolioLenis;
      lenis.destroy();
      gsap.ticker.remove(tick);
    };
  }, []);

  return (
    <div className="min-h-screen relative overflow-x-hidden bg-[#080808] text-white">
      <Cursor />
      <VideoScrub />

      {/* Fixed Creative Developer Header */}
      <header className="fixed top-0 left-0 right-0 z-[60] px-5 sm:px-10 md:px-16 py-5">
        <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/30 to-transparent pointer-events-none" />
        <nav aria-label="Main navigation" className="relative max-w-7xl mx-auto flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 hover:opacity-90 transition-opacity">
            <img
              src="/photo/logo navbar inverse.png"
              alt="Ranveer Amilkanthwar"
              className="h-8 sm:h-9 w-auto object-contain"
            />
            <span className="hidden sm:inline-block font-mono text-[10px] tracking-[0.26em] uppercase text-white/60 border-l border-white/15 pl-3">
              DEV.STUDIO
            </span>
          </Link>

          <ul className="hidden lg:flex items-center gap-1.5 text-[11px] uppercase tracking-[0.24em] font-semibold">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`px-4 py-2 rounded-full transition-all duration-300 ${
                      active
                        ? "text-[#ff6b1a] bg-white/10 border border-[#ff6b1a]/30"
                        : "text-white/65 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="hidden lg:flex items-center gap-2.5">
            <a
              href="/#bunny-ai"
              className="dev-btn-ghost px-4 py-2 text-[11px] uppercase tracking-[0.16em]"
            >
              Assistant
            </a>
            <a
              href="https://github.com/ranveeramilkanthwar-cyber"
              target="_blank"
              rel="noopener noreferrer"
              className="dev-btn-primary px-4 py-2 text-[11px] uppercase tracking-[0.16em]"
            >
              GitHub ↗
            </a>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="lg:hidden dev-btn-ghost px-3.5 py-2 text-xs uppercase tracking-widest shrink-0"
            aria-label="Toggle Menu"
          >
            {menuOpen ? "Close" : "Menu"}
          </button>
        </nav>

        {menuOpen && (
          <div className="lg:hidden relative dev-glass mt-3 p-4 flex flex-col gap-2">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="px-4 py-2.5 rounded-xl text-xs uppercase tracking-[0.2em] font-semibold text-white/80 hover:bg-white/10"
              >
                {item.label}
              </Link>
            ))}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
              <a
                href="/#bunny-ai"
                onClick={() => setMenuOpen(false)}
                className="dev-btn-ghost py-2.5 text-center text-xs"
              >
                Assistant
              </a>
              <a
                href="https://github.com/ranveeramilkanthwar-cyber"
                target="_blank"
                rel="noopener noreferrer"
                className="dev-btn-primary py-2.5 text-center text-xs"
              >
                GitHub ↗
              </a>
            </div>
          </div>
        )}
      </header>

      <main className="relative z-10">{children}</main>

      <footer className="relative z-10 border-t border-white/10 mt-20 bg-black/50 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-5 sm:px-10 md:px-16 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/50">
          <p className="font-mono tracking-wider uppercase text-[11px]">
            Ranveer Amilkanthwar · AI, 3D WebGL &amp; Embedded Systems
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/projects" className="hover:text-[#ff6b1a] transition-colors">
              Projects
            </Link>
            <a
              href="https://github.com/ranveeramilkanthwar-cyber"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#ff6b1a] transition-colors"
            >
              GitHub ↗
            </a>
            <a
              href="https://ranveeramilkanthwar-cyber.github.io/ranveeramilkanthwar-cyber/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-cyan-400 transition-colors"
            >
              GitHub Profile Hub ↗
            </a>
            <a href="mailto:ranveeramilkanthwar@gmail.com" className="hover:text-[#ff6b1a] transition-colors">
              Email
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
