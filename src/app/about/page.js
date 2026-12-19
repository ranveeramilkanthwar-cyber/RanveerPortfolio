"use client";
import Link from "next/link";
import PortfolioShell from "@/components/PortfolioShell";
import { useLivePortfolioData } from "@/lib/github";

export default function AboutPage() {
  const { data } = useLivePortfolioData();
  const liveSitesCount = (data.repos || []).filter((r) => Boolean(r.homepage || r.dashboardUrl)).length;

  return (
    <PortfolioShell>
      <div id="about-section" className="max-w-6xl mx-auto px-5 sm:px-10 md:px-16 pt-28 pb-16">
        <section className="dev-glass p-7 sm:p-12 space-y-6">
          <span className="dev-pill px-3.5 py-1 text-[10px] font-mono uppercase tracking-widest text-[#ff6b1a] inline-block">
            B.TECH / B.E. INFORMATION TECHNOLOGY (IT) STUDENT
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
            Engineering Creative Tech Across <span className="ghost-orange">AI, 3D &amp; Full-Stack</span>.
          </h1>
          <p className="text-sm sm:text-base text-white/70 leading-relaxed max-w-3xl">
            I&apos;m <strong className="text-white">Ranveer Amilkanthwar</strong>, an Information Technology (IT) undergraduate based in India designing and shipping full-stack software, real-time{" "}
            <strong className="text-white">DirectML &amp; OpenVINO computer-vision systems</strong>,{" "}
            <strong className="text-white">Three.js WebGL interactive games</strong>, and{" "}
            <strong className="text-white">cryptographic web &amp; desktop utilities</strong> paired with live telemetry consoles.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 pt-2">
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5 text-center">
              <strong className="text-3xl font-black text-white block">{data.stats.totalRepos}</strong>
              <span className="text-[11px] font-mono uppercase text-white/50">Public Repos</span>
            </div>
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5 text-center">
              <strong className="text-3xl font-black text-cyan-300 block">{data.stats.totalCommits ?? data.stats.totalContributions}</strong>
              <span className="text-[11px] font-mono uppercase text-white/50">Total Commits</span>
            </div>
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5 text-center">
              <strong className="text-3xl font-black text-[#ff6b1a] block">{data.stats.totalContributions}</strong>
              <span className="text-[11px] font-mono uppercase text-white/50">Contributions</span>
            </div>
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5 text-center">
              <strong className="text-3xl font-black text-purple-300 block">{liveSitesCount}</strong>
              <span className="text-[11px] font-mono uppercase text-white/50">Live Web Apps</span>
            </div>
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5 text-center">
              <strong className="text-3xl font-black text-emerald-400 block">{data.stats.longestStreak}d</strong>
              <span className="text-[11px] font-mono uppercase text-white/50">Longest Streak</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-4">
            <Link href="/resume" className="dev-btn-primary px-6 py-3 text-xs uppercase tracking-wider">
              IT Student Resume ↗
            </Link>
            <Link href="/projects" className="dev-btn-ghost px-6 py-3 text-xs uppercase tracking-wider">
              Browse All Projects →
            </Link>
            <a
              href="https://github.com/ranveeramilkanthwar-cyber"
              target="_blank"
              rel="noopener noreferrer"
              className="dev-btn-ghost px-6 py-3 text-xs uppercase tracking-wider"
            >
              GitHub Profile ↗
            </a>
          </div>
        </section>
      </div>
    </PortfolioShell>
  );
}
