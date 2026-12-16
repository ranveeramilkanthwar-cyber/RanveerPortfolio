"use client";
import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import PortfolioShell from "@/components/PortfolioShell";
import LiveDashboards from "@/components/LiveDashboards";
import ProjectCard from "@/components/ProjectCard";
import BunnyAssistant from "@/components/BunnyAssistant";
import ProjectPreviewModal from "@/components/ProjectPreviewModal";
import { useLivePortfolioData } from "@/lib/github";

const CATEGORIES = ["All", "Hardware & IoT", "AI & Vision", "3D & Games", "Web & Mobile"];

const CAPABILITIES = [
  {
    title: "AI & Computer Vision",
    desc: "DirectML & OpenVINO GPU acceleration, MediaPipe hand tracking, multi-agent systems, and offline AI assistants.",
    tags: "Python · MediaPipe · OpenVINO · DirectML",
    tint: "from-indigo-50 to-purple-50",
    accent: "text-indigo-700",
  },
  {
    title: "3D & Interactive Arcade",
    desc: "Physics-driven browser games, WebGL shaders, procedural tracks, and canvas arcade engines.",
    tags: "Three.js · Cannon-es · Canvas",
    tint: "from-rose-50 to-pink-50",
    accent: "text-rose-700",
  },
  {
    title: "Full-Stack Web & Mobile",
    desc: "Responsive Next.js apps, offline-first PWAs, Chrome extensions, and Android Kotlin companions.",
    tags: "Next.js · React · TypeScript · Kotlin",
    tint: "from-sky-50 to-cyan-50",
    accent: "text-sky-700",
  },
  {
    title: "Arduino & Embedded IoT",
    desc: "Verified ATmega328P firmware, PIR/LDR sensor nodes, pan-servo trackers, and Web Serial live dashboards.",
    tags: "C++ · Arduino Uno · Web Serial · IIoT",
    tint: "from-emerald-50 to-teal-50",
    accent: "text-emerald-700",
  },
];

function HomeContent() {
  const { data, liveSynced } = useLivePortfolioData();
  const searchParams = useSearchParams();
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [previewRepo, setPreviewRepo] = useState(null);

  const previewParam = searchParams.get("preview");
  const chatParam = searchParams.get("chat") === "1";

  useEffect(() => {
    if (!previewParam) return;
    const match = data.repos.find((r) => r.name.toLowerCase() === previewParam.toLowerCase());
    if (match) setPreviewRepo(match);
  }, [previewParam, data.repos]);

  const displayRepos = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.repos
      .filter((r) => r.name.toLowerCase() !== "ranveeramilkanthwar-cyber")
      .filter((r) => category === "All" || r.category === category)
      .filter(
        (r) =>
          !q ||
          r.name.toLowerCase().includes(q) ||
          r.summary.toLowerCase().includes(q) ||
          r.language.toLowerCase().includes(q)
      );
  }, [data.repos, category, query]);

  const featured = displayRepos.slice(0, 9);

  function openPreviewByName(name) {
    const found = data.repos.find((r) => r.name.toLowerCase() === name.toLowerCase());
    if (found) setPreviewRepo(found);
  }

  return (
    <PortfolioShell>
      {/* Hero Section */}
      <section className="clay-card p-7 sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <span className="clay-pill px-4 py-1.5 text-xs font-extrabold text-teal-700 inline-flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            {liveSynced ? "Live Synced from GitHub" : "Auto-Synced Developer Portfolio"}
          </span>
          <span className="clay-pill px-4 py-1.5 text-xs font-bold text-slate-600">
            📍 India · Open for Collabs &amp; Builds
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
          <div className="lg:col-span-7 space-y-4">
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-[1.08] text-slate-900">
              Hey, I&apos;m <span className="gradient-title">Ranveer</span>&nbsp;✨
            </h1>
            <p className="text-base sm:text-lg text-slate-600 font-medium leading-relaxed max-w-2xl">
              Creative Developer &amp; UI Engineer crafting lovable <strong>AI computer-vision tools</strong>,{" "}
              <strong>WebGL 3D games</strong>, <strong>Arduino IoT hardware</strong>, and{" "}
              <strong>full-stack web apps</strong>—from first prototype to live launch.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <a href="#dashboards" className="clay-btn-primary px-5 py-2.5 text-xs font-extrabold">
                🧱 Play Brick Breaker ↓
              </a>
              <a href="#bunny-ai" className="clay-btn-soft px-4 py-2.5 text-xs font-extrabold text-pink-600">
                🐰 Chat With Bunny (36 Langs)
              </a>
              <Link href="/projects" className="clay-btn-soft px-4 py-2.5 text-xs font-extrabold text-indigo-700">
                All {data.stats.totalRepos} Projects →
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            <div className="clay-card p-4 bg-gradient-to-br from-cyan-50 to-white">
              <span className="text-[11px] font-extrabold text-cyan-700 uppercase">Public Repos</span>
              <strong className="text-3xl font-black text-slate-900 block mt-1">{data.stats.totalRepos}</strong>
              <span className="text-xs font-semibold text-slate-500">Sorted newest first</span>
            </div>
            <div className="clay-card p-4 bg-gradient-to-br from-pink-50 to-white">
              <span className="text-[11px] font-extrabold text-pink-700 uppercase">Contributions</span>
              <strong className="text-3xl font-black text-slate-900 block mt-1">{data.stats.totalContributions}</strong>
              <span className="text-xs font-semibold text-slate-500">{data.stats.activeDays} active days</span>
            </div>
            <div className="clay-card p-4 bg-gradient-to-br from-purple-50 to-white">
              <span className="text-[11px] font-extrabold text-purple-700 uppercase">Longest Streak</span>
              <strong className="text-3xl font-black text-slate-900 block mt-1">{data.stats.longestStreak}d</strong>
              <span className="text-xs font-semibold text-slate-500">Current: {data.stats.currentStreak}d</span>
            </div>
            <div className="clay-card p-4 bg-gradient-to-br from-emerald-50 to-white">
              <span className="text-[11px] font-extrabold text-emerald-700 uppercase">Newest Build</span>
              <strong className="text-sm font-black text-slate-900 block mt-2 truncate">
                {data.repos[0]?.name || "arduino-traffic-light"}
              </strong>
              <span className="text-xs font-semibold text-emerald-700">{data.repos[0]?.createdAt}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Left-Center Standing Bunny AI Assistant + Right Quick Highlight Panel */}
      <section className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8">
          <BunnyAssistant
            liveRepos={data.repos}
            onOpenRepoPreview={openPreviewByName}
            autoFocus={chatParam}
          />
        </div>
        <div className="lg:col-span-4 clay-card p-6 flex flex-col justify-between bg-gradient-to-br from-indigo-50/80 to-white">
          <div>
            <span className="clay-pill px-3 py-1 text-[10.5px] font-extrabold text-indigo-700 inline-block mb-2">
              QUICK SPOTLIGHT · AUTO-SYNCED
            </span>
            <h3 className="text-xl font-black text-slate-900">Instant App Previews</h3>
            <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
              Click any project below to open its working dashboard, live website, or README right inside a small popup on this screen.
            </p>
            <div className="mt-4 space-y-2.5">
              {data.repos.slice(0, 4).map((r) => (
                <div key={r.name} className="clay-pill px-3.5 py-2 flex items-center justify-between gap-2">
                  <a
                    href={r.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-extrabold text-slate-900 hover:text-indigo-600 truncate"
                  >
                    {r.name} ↗
                  </a>
                  <button
                    type="button"
                    onClick={() => setPreviewRepo(r)}
                    className="text-[11px] font-extrabold text-teal-700 shrink-0 cursor-pointer"
                  >
                    🔍 Preview
                  </button>
                </div>
              ))}
            </div>
          </div>
          <Link href="/projects" className="clay-btn-soft px-4 py-2.5 text-xs font-extrabold text-center text-indigo-700 mt-4">
            Open All {data.stats.totalRepos} Repos →
          </Link>
        </div>
      </section>

      {/* Creamy Cyan Inline Brick Breaker + Dashboards (Above Projects!) */}
      <LiveDashboards stats={data.stats} calendar={data.calendar} />

      {/* Latest Projects Grid (Newest First) */}
      <section id="projects" className="mt-14 scroll-mt-24">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-6">
          <div>
            <span className="clay-pill px-3.5 py-1 text-[11px] font-extrabold text-indigo-700 inline-block mb-2">
              NEWEST REPOSITORIES ON TOP
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Featured &amp; Latest Builds
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Repo links display clean names alongside concise descriptions, dashboards, and popup previews.
            </p>
          </div>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search repos or tech..."
            className="clay-pill px-4 py-2 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-indigo-300"
          />
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-2xl text-xs font-extrabold cursor-pointer transition-all ${
                category === cat ? "clay-btn-primary" : "clay-btn-soft text-slate-700"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featured.map((repo, idx) => (
            <ProjectCard
              key={repo.name}
              repo={repo}
              isNewest={category === "All" && !query && idx === 0}
              onPreview={setPreviewRepo}
            />
          ))}
        </div>

        <div className="mt-8 flex justify-center">
          <Link href="/projects" className="clay-btn-soft px-7 py-3.5 text-sm font-extrabold text-indigo-700">
            View All {displayRepos.length} Repositories →
          </Link>
        </div>
      </section>

      {/* Capabilities */}
      <section className="mt-14">
        <div className="mb-6">
          <span className="clay-pill px-3.5 py-1 text-[11px] font-extrabold text-emerald-700 inline-block mb-2">
            ENGINEERING ARSENAL
          </span>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">What I Build</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {CAPABILITIES.map((c) => (
            <div key={c.title} className={`clay-card p-6 bg-gradient-to-br ${c.tint}`}>
              <h3 className={`text-lg font-black ${c.accent}`}>{c.title}</h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">{c.desc}</p>
              <div className="mt-4 pt-3 border-t border-white/80 text-[11px] font-extrabold text-slate-700">
                {c.tags}
              </div>
            </div>
          ))}
        </div>
      </section>

      <ProjectPreviewModal repo={previewRepo} onClose={() => setPreviewRepo(null)} />
    </PortfolioShell>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <HomeContent />
    </Suspense>
  );
}
