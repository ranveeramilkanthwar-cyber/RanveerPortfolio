"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import PortfolioShell from "@/components/PortfolioShell";
import { useLivePortfolioData } from "@/lib/github";

const FLAGSHIP_SLUGS = [
  "ppl-tracker-iot",
  "kinetic-drop-camera-game",
  "3d-battel-game",
  "photo-to-word-full-stencil-image",
  "invisible-meeting-cam",
  "arduino-traffic-light",
  "arduino-street-automatic-light",
  "Trio-ai",
];

const SKILL_GROUPS = [
  {
    label: "Languages",
    items: ["JavaScript (ES2024+)", "TypeScript", "Python", "C / C++ (Arduino)", "Kotlin", "HTML5", "CSS3"],
  },
  {
    label: "Web & 3D",
    items: ["Next.js 15", "React 19", "Three.js", "Cannon-es", "Tailwind CSS v4", "GSAP", "Lenis", "Vite", "Flask"],
  },
  {
    label: "AI & Vision",
    items: ["YOLOv11n", "MediaPipe Hand/Pose", "OpenCV DNN", "OpenVINO", "DirectML GPU/NPU"],
  },
  {
    label: "Hardware & DevOps",
    items: ["Arduino Uno (ATmega328P)", "Web Serial API", "Git", "GitHub Actions CI/CD", "GitHub Pages", "Vercel"],
  },
];

export default function ResumePage() {
  const { data, liveSynced, syncing, refreshNow } = useLivePortfolioData();
  const [copied, setCopied] = useState(false);

  const flagshipRepos = useMemo(() => {
    const byName = new Map((data.repos || []).map((r) => [r.name.toLowerCase(), r]));
    const picked = [];
    for (const slug of FLAGSHIP_SLUGS) {
      const match = byName.get(slug.toLowerCase());
      if (match) picked.push(match);
    }
    for (const r of data.repos || []) {
      if (picked.length >= 6) break;
      if (!picked.some((p) => p.name === r.name)) picked.push(r);
    }
    return picked.slice(0, 6);
  }, [data.repos]);

  const liveDeployCount = useMemo(
    () => (data.repos || []).filter((r) => Boolean(r.homepage || r.dashboardUrl)).length,
    [data.repos]
  );

  async function copyAtsSummary() {
    const lines = [
      "RANVEER AMILKANTHWAR",
      "B.Tech / B.E. Information Technology (IT) Student | AI, 3D WebGL, Full-Stack & IoT Developer",
      "India | ranveeramilkanthwar@gmail.com | https://github.com/ranveeramilkanthwar-cyber | https://ranveer-portfolio-mocha.vercel.app",
      "",
      `LIVE GITHUB METRICS: ${data.stats.totalRepos} Public Repositories | ${data.stats.totalCommits ?? data.stats.totalContributions} Commits | ${data.stats.totalContributions} Contributions | ${liveDeployCount} Live Deployments`,
      "",
      "EDUCATION",
      "- Bachelor of Technology / Engineering (B.Tech / B.E.) in Information Technology (IT) — India",
      "  Focus: Software Engineering, Computer Vision, Full-Stack Web Apps, 3D Graphics, Embedded IoT Systems",
      "",
      "SELECTED TECHNICAL PROJECTS",
      ...flagshipRepos.map(
        (r) => `- ${r.name} (${r.language}${r.commits ? `, ${r.commits} commits` : ""}): ${r.summary} [${r.homepage || r.url}]`
      ),
    ].join("\n");
    try {
      await navigator.clipboard.writeText(lines);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {}
  }

  return (
    <PortfolioShell>
      <div className="max-w-5xl mx-auto px-5 sm:px-10 pt-28 pb-20 print:pt-4 print:pb-4 print:px-4">
        {/* Top Interactive Controls (hidden cleanly when printing PDF) */}
        <div className="print:hidden flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <span className="dev-pill px-3.5 py-1 text-[10px] font-mono uppercase tracking-widest text-[#ff6b1a] inline-block">
              IT STUDENT CV · LIVE GITHUB VERIFIED
            </span>
            <p className="text-xs text-white/55 mt-1">
              Numbers and project links stay synced live ({liveSynced ? "Synced Live" : "Snapshot"} · Auto-audited every 6 hours).
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={refreshNow} className="dev-btn-ghost px-4 py-2 text-xs font-mono">
              {syncing ? "Syncing..." : "Sync Metrics ↻"}
            </button>
            <button type="button" onClick={copyAtsSummary} className="dev-btn-ghost px-4 py-2 text-xs">
              {copied ? "Copied ATS Text ✓" : "Copy Text CV"}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="dev-btn-primary px-5 py-2 text-xs uppercase tracking-wider"
            >
              Print / Save PDF ⎙
            </button>
          </div>
        </div>

        {/* Printable + Screen IT Student Resume Sheet */}
        <article className="resume-sheet dev-glass p-7 sm:p-11 space-y-8 print:bg-white print:text-black print:border-0 print:shadow-none print:p-0">
          {/* Identity Header */}
          <header className="border-b border-white/15 print:border-gray-300 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#ff6b1a] print:text-orange-700 font-bold mb-1">
                Information Technology (IT) Undergraduate
              </p>
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white print:text-black">
                Ranveer Amilkanthwar
              </h1>
              <p className="text-sm sm:text-base text-white/75 print:text-gray-700 mt-1.5 font-medium">
                B.Tech / B.E. Information Technology Student · AI Vision, Full-Stack Web, 3D WebGL &amp; Arduino IoT Engineer
              </p>
            </div>
            <div className="text-xs font-mono space-y-1 text-white/70 print:text-gray-700 sm:text-right">
              <div>India</div>
              <div>
                <a href="mailto:ranveeramilkanthwar@gmail.com" className="hover:text-[#ff6b1a]">
                  ranveeramilkanthwar@gmail.com
                </a>
              </div>
              <div>
                <a
                  href="https://github.com/ranveeramilkanthwar-cyber"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#ff6b1a]"
                >
                  github.com/ranveeramilkanthwar-cyber
                </a>
              </div>
              <div>
                <Link href="/" className="hover:text-[#ff6b1a]">
                  ranveer-portfolio-mocha.vercel.app
                </Link>
              </div>
            </div>
          </header>

          {/* Live Verified Proof Metrics */}
          <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-white/[0.04] print:bg-gray-100 border border-white/10 print:border-gray-300 p-3.5">
              <span className="block font-mono text-[10px] uppercase text-white/50 print:text-gray-600">Public Repositories</span>
              <strong className="text-2xl font-black text-white print:text-black">{data.stats.totalRepos}</strong>
            </div>
            <div className="rounded-xl bg-white/[0.04] print:bg-gray-100 border border-white/10 print:border-gray-300 p-3.5">
              <span className="block font-mono text-[10px] uppercase text-white/50 print:text-gray-600">Tracked Commits</span>
              <strong className="text-2xl font-black text-cyan-300 print:text-black">{data.stats.totalCommits ?? data.stats.totalContributions}</strong>
            </div>
            <div className="rounded-xl bg-white/[0.04] print:bg-gray-100 border border-white/10 print:border-gray-300 p-3.5">
              <span className="block font-mono text-[10px] uppercase text-white/50 print:text-gray-600">GitHub Contributions</span>
              <strong className="text-2xl font-black text-[#ff6b1a] print:text-black">{data.stats.totalContributions}</strong>
            </div>
            <div className="rounded-xl bg-white/[0.04] print:bg-gray-100 border border-white/10 print:border-gray-300 p-3.5">
              <span className="block font-mono text-[10px] uppercase text-white/50 print:text-gray-600">Live Web / UI Apps</span>
              <strong className="text-2xl font-black text-emerald-400 print:text-black">{liveDeployCount}</strong>
            </div>
          </section>

          {/* Education */}
          <section className="space-y-3">
            <h2 className="text-xs font-mono uppercase tracking-[0.25em] text-[#ff6b1a] print:text-orange-700 font-bold border-b border-white/10 print:border-gray-300 pb-2">
              Education &amp; Academic Track
            </h2>
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-white print:text-black">
                  B.Tech / B.E. in Information Technology (IT)
                </h3>
                <p className="text-xs sm:text-sm text-white/70 print:text-gray-700 mt-1">
                  Focused on Software Engineering, Applied Edge AI &amp; Computer Vision, Interactive 3D Web Systems, and Microcontroller IoT Automation.
                </p>
              </div>
              <span className="font-mono text-xs text-white/60 print:text-gray-600 shrink-0">India · Pursuing</span>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {[
                "Data Structures & Algorithms",
                "Object-Oriented Systems",
                "Computer Vision & Edge AI",
                "Full-Stack Web Engineering",
                "WebGL / 3D Simulation",
                "Embedded IoT & Serial Protocols",
              ].map((course) => (
                <span
                  key={course}
                  className="dev-pill print:border-gray-300 print:bg-gray-50 px-3 py-1 text-[11px] font-mono text-white/80 print:text-gray-800"
                >
                  {course}
                </span>
              ))}
            </div>
          </section>

          {/* Technical Skills */}
          <section className="space-y-3">
            <h2 className="text-xs font-mono uppercase tracking-[0.25em] text-[#ff6b1a] print:text-orange-700 font-bold border-b border-white/10 print:border-gray-300 pb-2">
              Technical Skills
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {SKILL_GROUPS.map((g) => (
                <div
                  key={g.label}
                  className="rounded-xl bg-white/[0.03] print:bg-transparent border border-white/10 print:border-gray-300 p-4"
                >
                  <h3 className="text-xs font-mono uppercase tracking-wider text-cyan-300 print:text-gray-900 font-bold mb-2">
                    {g.label}
                  </h3>
                  <p className="text-xs sm:text-sm text-white/80 print:text-gray-800 leading-relaxed">
                    {g.items.join(" · ")}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Shipped Engineering Builds (Live Synced) */}
          <section className="space-y-3.5">
            <h2 className="text-xs font-mono uppercase tracking-[0.25em] text-[#ff6b1a] print:text-orange-700 font-bold border-b border-white/10 print:border-gray-300 pb-2">
              Key Engineering Projects (Live Linked &amp; Counted)
            </h2>
            <div className="space-y-3">
              {flagshipRepos.map((repo) => (
                <div
                  key={repo.name}
                  className="rounded-xl bg-white/[0.03] print:bg-transparent border border-white/10 print:border-gray-300 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={repo.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-extrabold text-sm sm:text-base text-white print:text-black hover:text-[#ff6b1a]"
                      >
                        {repo.name} ↗
                      </a>
                      <span className="dev-pill px-2 py-0.5 text-[10px] font-mono text-cyan-300 print:text-gray-700 print:border-gray-300">
                        {repo.language}
                      </span>
                      {typeof repo.commits === "number" && repo.commits > 0 && (
                        <span className="font-mono text-[10px] text-emerald-400 print:text-gray-700">
                          {repo.commits} commits
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-white/70 print:text-gray-700 mt-1 leading-relaxed">
                      {repo.summary}
                    </p>
                  </div>
                  {(repo.homepage || repo.dashboardUrl) && (
                    <a
                      href={repo.dashboardUrl || repo.homepage}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="print:hidden dev-btn-ghost px-3.5 py-1.5 text-[11px] font-mono shrink-0"
                    >
                      Live App ↗
                    </a>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Engineering Focus & Availability */}
          <section className="space-y-2 pt-2 border-t border-white/10 print:border-gray-300">
            <h2 className="text-xs font-mono uppercase tracking-[0.25em] text-[#ff6b1a] print:text-orange-700 font-bold">
              Opportunities &amp; Focus Areas
            </h2>
            <p className="text-xs sm:text-sm text-white/75 print:text-gray-800 leading-relaxed">
              Open to **Software Engineering Internships**, **Applied AI / Computer Vision Projects**, **Full-Stack Next.js / React Builds**, and **Embedded IoT Prototyping**. Every project listed above is open-source with automated GitHub Actions verification.
            </p>
          </section>
        </article>
      </div>
    </PortfolioShell>
  );
}
