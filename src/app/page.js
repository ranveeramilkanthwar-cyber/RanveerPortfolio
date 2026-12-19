"use client";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import PortfolioShell from "@/components/PortfolioShell";
import BlurText from "@/components/BlurText";
import BunnyAssistant from "@/components/BunnyAssistant";
import ProjectCard from "@/components/ProjectCard";
import ProjectPreviewModal from "@/components/ProjectPreviewModal";
import { useLivePortfolioData } from "@/lib/github";

gsap.registerPlugin(ScrollTrigger);

const CATEGORIES = ["All", "Systems & Security", "AI & Vision", "3D & Games", "Web & Mobile"];

function DeveloperHomeInner() {
  const { data, liveSynced, syncing, refreshNow } = useLivePortfolioData();
  const [category, setCategory] = useState("All");
  const [previewRepo, setPreviewRepo] = useState(null);
  const [autoChat, setAutoChat] = useState(false);
  const searchParams = useSearchParams();
  const heroRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".hero-kicker", { y: 14, opacity: 0, duration: 0.45, ease: "power3.out" });
      gsap.from(".hero-ghost", { y: 28, opacity: 0, duration: 0.55, ease: "power4.out", delay: 0.06 });
      gsap.from(".hero-letter", {
        y: 38,
        opacity: 0,
        rotateX: -25,
        stagger: 0.035,
        duration: 0.55,
        ease: "power4.out",
        delay: 0.1,
      });
      gsap.from(".hero-cta", { y: 16, opacity: 0, duration: 0.45, ease: "power3.out", delay: 0.28 });

      gsap.utils.toArray(".reveal-up").forEach((el) => {
        gsap.from(el, {
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
          y: 26,
          opacity: 0,
          duration: 0.6,
          ease: "power3.out",
        });
      });
    }, heroRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const prevSlug = searchParams.get("preview");
    if (prevSlug && data.repos?.length) {
      const match = data.repos.find((r) => r.name.toLowerCase() === prevSlug.toLowerCase());
      if (match) setPreviewRepo(match);
    }
    if (searchParams.get("chat") === "1") {
      setAutoChat(true);
      document.getElementById("bunny-ai")?.scrollIntoView({ behavior: "smooth" });
    }
  }, [searchParams, data.repos]);

  const featuredRepos = useMemo(() => {
    const list =
      category === "All" ? data.repos : data.repos.filter((r) => r.category === category);
    // Prioritize repos with interactive live homepages/dashboards first while keeping newest order
    const sorted = [...list].sort((a, b) => {
      const aLive = Number(Boolean(a.dashboardUrl || a.homepage));
      const bLive = Number(Boolean(b.dashboardUrl || b.homepage));
      if (aLive !== bLive) return bLive - aLive;
      return b.createdAt.localeCompare(a.createdAt);
    });
    return sorted.slice(0, 9);
  }, [data.repos, category]);

  const openRepoByName = (name) => {
    const found = data.repos.find((r) => r.name.toLowerCase() === name.toLowerCase());
    if (found) setPreviewRepo(found);
  };

  return (
    <PortfolioShell>
      <div ref={heroRef}>
        {/* HERO SECTION OVER SCROLLING 3D CHARACTER BACKGROUND */}
        <section className="relative min-h-[100svh] sm:min-h-[115vh] flex flex-col justify-center px-5 sm:px-10 md:px-16 pt-24 pb-16 overflow-x-clip">
          <div className="max-w-7xl w-full mx-auto min-w-0">
            <div className="max-w-4xl min-w-0">
              <p className="hero-kicker font-mono text-[10px] sm:text-xs text-[#ff6b1a] tracking-[0.2em] sm:tracking-[0.28em] uppercase font-bold mb-5 flex flex-wrap items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-[#ff6b1a] animate-pulse shrink-0" />
                <span>B.Tech / B.E. IT Student · Creative Developer · AI, 3D &amp; Full-Stack Engineer</span>
              </p>

              <h1 className="font-black tracking-tighter leading-[0.84] mb-8 hero-clamp-text break-words">
                <span className="hero-ghost block ghost">Hey, I&apos;m</span>
                <span className="block text-white mt-1 sm:-mt-3">
                  {"Ranveer.".split("").map((ch, idx) => (
                    <span key={idx} className="hero-letter inline-block">
                      {ch}
                    </span>
                  ))}
                </span>
              </h1>

              <div className="max-w-xl space-y-4">
                <BlurText
                  animateOnMount
                  text="I engineer *cinematic* web platforms, *autonomous* AI systems, *Three.js* 3D worlds, and *scalable* desktop &amp; ML pipelines from architecture to production."
                  delay={26}
                  className="text-base sm:text-lg text-white/80 font-medium leading-relaxed"
                />
                <BlurText
                  animateOnMount
                  text="Powered by *Next.js*, *React*, *Python*, *PyTorch*, *OpenVINO*, *DirectML*, *Three.js*, and *Kotlin* — continuously synced across live deployments."
                  delay={22}
                  className="text-xs sm:text-sm text-white/50 font-light leading-relaxed"
                />
              </div>

              {/* Developer Telemetry Strip */}
              <div className="hero-cta flex flex-wrap items-center gap-3 sm:gap-4 mt-8">
                <a href="#work-section" className="dev-btn-primary px-6 py-3 text-xs sm:text-sm uppercase tracking-wider">
                  Explore Builds ↓
                </a>
                <Link href="/resume" className="dev-btn-ghost px-6 py-3 text-xs sm:text-sm uppercase tracking-wider">
                  ATS Resume
                </Link>
                <a href="#bunny-ai" className="dev-btn-ghost px-6 py-3 text-xs sm:text-sm uppercase tracking-wider">
                  Ask Assistant
                </a>
                <div className="flex flex-wrap items-center gap-3 sm:gap-4 pl-1 sm:pl-3 font-mono text-[11px] text-white/60">
                  <span><strong className="text-white">{data.stats.totalRepos}</strong> Repos</span>
                  <span>·</span>
                  <span><strong className="text-[#ff6b1a]">{data.stats.totalCommits ?? data.stats.totalContributions}</strong> Commits</span>
                  <span>·</span>
                  <span><strong className="text-emerald-400">{data.stats.totalContributions}</strong> Contributions</span>
                  <span>·</span>
                  <button
                    type="button"
                    onClick={refreshNow}
                    className="text-cyan-300 hover:text-cyan-200 transition-colors cursor-pointer"
                    title="Sync latest repos, commits, and contributions now"
                  >
                    {syncing ? "Syncing..." : liveSynced ? "Synced Live ↻" : "Auto-Sync ↻"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SELECTED WORK & INTERACTIVE LIVE HOMEPAGES / DASHBOARDS */}
        <section id="work-section" className="px-5 sm:px-10 md:px-16 py-16 sm:py-24">
          <div className="max-w-7xl mx-auto">
            <div className="reveal-up flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
              <div>
                <p className="font-mono text-[11px] text-[#ff6b1a] tracking-[0.28em] uppercase font-bold mb-2">
                  Selected Productions · Interactive Popups
                </p>
                <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
                  Live Apps &amp; <span className="ghost">Dashboards</span>
                </h2>
                <p className="text-sm text-white/60 mt-2 max-w-xl">
                  Real deployed homepages and hardware telemetry consoles—open any card to run and interact with the original application directly in place.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                      category === cat
                        ? "dev-btn-primary"
                        : "dev-btn-ghost text-white/75"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredRepos.map((repo, idx) => (
                <ProjectCard
                  key={repo.name}
                  repo={repo}
                  isNewest={category === "All" && idx === 0}
                  onPreview={setPreviewRepo}
                />
              ))}
            </div>

            <div className="mt-10 flex justify-center">
              <Link href="/projects" className="dev-btn-ghost px-7 py-3 text-xs uppercase tracking-[0.2em]">
                Browse Complete Repository Index ({data.repos.length}) ↗
              </Link>
            </div>

            {data.recentCommits?.length > 0 && (
              <div className="reveal-up mt-12 dev-glass p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div>
                    <p className="font-mono text-[10px] text-cyan-300 tracking-[0.25em] uppercase font-bold">
                      Live GitHub Pulse · Parallel Commit Feed
                    </p>
                    <h3 className="text-lg sm:text-xl font-black text-white mt-0.5">
                      Latest Commits Across Repositories
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={refreshNow}
                    className="dev-btn-ghost px-3.5 py-1.5 text-[11px] font-mono uppercase tracking-wider"
                  >
                    {syncing ? "Refreshing..." : "Refresh Live ↻"}
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {data.recentCommits.slice(0, 6).map((c, idx) => (
                    <a
                      key={`${c.repo}-${c.sha || idx}`}
                      href={c.url || `https://github.com/ranveeramilkanthwar-cyber/${c.repo}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/10 p-3.5 transition-colors flex flex-col justify-between gap-1.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                        <span className="text-[#ff6b1a] font-bold truncate">{c.repo}</span>
                        <span className="text-cyan-300 shrink-0">{c.shortSha || "commit"} · {(c.date || "").slice(0, 10)}</span>
                      </div>
                      <p className="text-xs text-white/80 line-clamp-1 font-medium">{c.message}</p>
                    </a>
                  ))}
                </div>

                {/* 6-Hour Automation Health + Developer Quest Badges */}
                <div className="mt-5 pt-4 border-t border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 font-bold">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      6h Auto-Audit: {data.automation?.healthStatus === "ALL_CHECKS_OPERATIONAL" ? "Healthy" : "Active"}
                    </span>
                    <span className="dev-pill px-3 py-1 text-white/75">
                      {data.automation?.livePagesCount ?? (data.repos || []).filter((r) => Boolean(r.homepage || r.dashboardUrl)).length} Live Web Sites Verified
                    </span>
                    <span className="dev-pill px-3 py-1 text-white/60">
                      {data.automation?.lastAuditAt ? `Last Check: ${data.automation.lastAuditAt.slice(0, 16).replace("T", " ")} UTC` : "Cron: 0 */6 * * *"}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
                    {(data.stats.totalRepos || 0) >= 50 && (
                      <span className="px-2.5 py-1 rounded-full bg-amber-400/15 border border-amber-400/35 text-amber-300 font-bold">
                        🏆 50+ Repo Architect
                      </span>
                    )}
                    {(data.stats.totalCommits || 0) >= 1000 && (
                      <span className="px-2.5 py-1 rounded-full bg-cyan-400/15 border border-cyan-400/35 text-cyan-300 font-bold">
                        ⚡ 1K+ Commit Forge
                      </span>
                    )}
                    <span className="px-2.5 py-1 rounded-full bg-purple-400/15 border border-purple-400/35 text-purple-300 font-bold">
                      🤖 Edge AI + Systems Builder
                    </span>
                    <Link href="/resume" className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold">
                      ATS Resume
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ABOUT CRAFT & LEFT-CENTER STANDING BUNNY AI CONCIERGE */}
        <section id="about-section" className="px-5 sm:px-10 md:px-16 py-16 sm:py-24">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 reveal-up">
              <BunnyAssistant
                liveRepos={data.repos}
                liveStats={data.stats}
                onOpenRepoPreview={openRepoByName}
                autoFocus={autoChat}
              />
            </div>

            <div className="lg:col-span-5 dev-glass p-6 sm:p-8 reveal-up space-y-6">
              <div>
                <p className="font-mono text-[11px] text-[#ff6b1a] tracking-[0.26em] uppercase font-bold mb-2">
                  Engineering Discipline
                </p>
                <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  Architecture Across <span className="ghost-orange">Every Layer</span>
                </h2>
              </div>

              <p className="text-sm text-white/70 leading-relaxed">
                From GPU/NPU real-time computer vision and offline biometric security utilities to WebGL physics games and full-stack Next.js platforms, every build is engineered end-to-end and verified cleanly.
              </p>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
                  <span className="block font-mono text-[10px] uppercase tracking-widest text-white/45">Public Repos</span>
                  <strong className="text-2xl font-black text-white">{data.stats.totalRepos}</strong>
                </div>
                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
                  <span className="block font-mono text-[10px] uppercase tracking-widest text-white/45">Total Commits</span>
                  <strong className="text-2xl font-black text-cyan-300">{data.stats.totalCommits ?? data.stats.totalContributions}</strong>
                </div>
                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
                  <span className="block font-mono text-[10px] uppercase tracking-widest text-white/45">Contributions</span>
                  <strong className="text-2xl font-black text-emerald-400">{data.stats.totalContributions}</strong>
                </div>
                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
                  <span className="block font-mono text-[10px] uppercase tracking-widest text-white/45">Longest Streak</span>
                  <strong className="text-2xl font-black text-[#ff6b1a]">{data.stats.longestStreak} days</strong>
                </div>
              </div>

              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-white/45 mb-3">
                  Core Stack
                </p>
                <div className="flex flex-wrap gap-2">
                  {[
                    "Next.js", "React 19", "Three.js", "TypeScript", "Python", "PyTorch",
                    "OpenVINO", "DirectML", "MediaPipe", "C# / .NET", "Kotlin", "Tailwind CSS",
                  ].map((s) => (
                    <span key={s} className="dev-pill px-3 py-1 text-[11px] font-mono text-white/80">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CONTACT SECTION (VideoScrub finishes smoothly when Contact enters view!) */}
        <section id="contact-section" className="px-5 sm:px-10 md:px-16 py-20 sm:py-28">
          <div className="max-w-5xl mx-auto dev-glass p-7 sm:p-12 reveal-up text-center">
            <p className="font-mono text-[11px] text-[#ff6b1a] tracking-[0.28em] uppercase font-bold mb-3">
              Collaborations &amp; Inquiries
            </p>
            <h2 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight text-white mb-4">
              Let&apos;s <span className="ghost-orange">Connect</span>
            </h2>
            <p className="text-sm sm:text-base text-white/65 max-w-xl mx-auto mb-8">
              Open to creative engineering collaborations, interactive AI products, WebGL interfaces, and full-stack software builds.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <a
                href="mailto:ranveeramilkanthwar@gmail.com"
                className="dev-btn-primary px-7 py-3 text-xs sm:text-sm uppercase tracking-wider"
              >
                Email Ranveer ↗
              </a>
              <Link href="/contact" className="dev-btn-ghost px-7 py-3 text-xs sm:text-sm uppercase tracking-wider">
                Contact Channels
              </Link>
              <a
                href="https://github.com/ranveeramilkanthwar-cyber?tab=repositories&sort=created"
                target="_blank"
                rel="noopener noreferrer"
                className="dev-btn-ghost px-7 py-3 text-xs sm:text-sm uppercase tracking-wider"
              >
                All Repositories ↗
              </a>
            </div>
          </div>
        </section>
      </div>

      <ProjectPreviewModal repo={previewRepo} onClose={() => setPreviewRepo(null)} />
    </PortfolioShell>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#080808]" />}>
      <DeveloperHomeInner />
    </Suspense>
  );
}
