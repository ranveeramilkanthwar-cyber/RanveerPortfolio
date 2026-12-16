"use client";
import Link from "next/link";
import PortfolioShell from "@/components/PortfolioShell";
import { useLivePortfolioData } from "@/lib/github";

export default function AboutPage() {
  const { data } = useLivePortfolioData();

  return (
    <PortfolioShell>
      <section className="clay-card p-8 sm:p-12 space-y-6">
        <span className="clay-pill px-3.5 py-1 text-[11px] font-extrabold text-indigo-700 inline-block">
          ABOUT RANVEER AMILKANTHWAR
        </span>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
          Building joyful tech across <span className="gradient-title">AI, 3D &amp; Hardware</span>.
        </h1>
        <p className="text-base text-slate-600 leading-relaxed max-w-3xl">
          I&apos;m a developer and builder based in India who loves shipping complete, playful products—from{" "}
          <strong>DirectML/OpenVINO computer-vision tools</strong> and <strong>Three.js 3D browser games</strong>{" "}
          to <strong>Arduino microcontroller projects</strong> with live Web Serial dashboards.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
          <div className="clay-card p-5 text-center">
            <strong className="text-3xl font-black text-indigo-600 block">{data.stats.totalRepos}</strong>
            <span className="text-xs font-bold text-slate-600">Public Repos</span>
          </div>
          <div className="clay-card p-5 text-center">
            <strong className="text-3xl font-black text-pink-600 block">{data.stats.totalContributions}</strong>
            <span className="text-xs font-bold text-slate-600">Contributions</span>
          </div>
          <div className="clay-card p-5 text-center">
            <strong className="text-3xl font-black text-emerald-600 block">{data.stats.longestStreak}d</strong>
            <span className="text-xs font-bold text-slate-600">Longest Streak</span>
          </div>
          <div className="clay-card p-5 text-center">
            <strong className="text-3xl font-black text-sky-600 block">{data.stats.activeDays}</strong>
            <span className="text-xs font-bold text-slate-600">Active Coding Days</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-4">
          <Link href="/projects" className="clay-btn-primary px-6 py-3 text-xs font-extrabold">
            Browse All Projects →
          </Link>
          <a
            href="https://github.com/ranveeramilkanthwar-cyber"
            target="_blank"
            rel="noopener noreferrer"
            className="clay-btn-soft px-6 py-3 text-xs font-extrabold text-indigo-700"
          >
            GitHub Profile ↗
          </a>
        </div>
      </section>
    </PortfolioShell>
  );
}
