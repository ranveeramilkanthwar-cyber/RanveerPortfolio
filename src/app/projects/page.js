"use client";
import { useMemo, useState } from "react";
import PortfolioShell from "@/components/PortfolioShell";
import ProjectCard from "@/components/ProjectCard";
import ProjectPreviewModal from "@/components/ProjectPreviewModal";
import { useLivePortfolioData } from "@/lib/github";

const CATEGORIES = ["All", "Hardware & IoT", "AI & Vision", "3D & Games", "Web & Mobile"];

export default function ProjectsPage() {
  const { data, liveSynced } = useLivePortfolioData();
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [previewRepo, setPreviewRepo] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.repos
      .filter((r) => category === "All" || r.category === category)
      .filter(
        (r) =>
          !q ||
          r.name.toLowerCase().includes(q) ||
          r.summary.toLowerCase().includes(q) ||
          r.language.toLowerCase().includes(q)
      );
  }, [data.repos, category, query]);

  return (
    <PortfolioShell>
      <section className="clay-card p-7 sm:p-10 mb-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div>
            <span className="clay-pill px-3.5 py-1 text-[11px] font-extrabold text-indigo-700 inline-block mb-2">
              {liveSynced ? "LIVE GITHUB DIRECTORY" : "COMPLETE REPOSITORY ARCHIVE"}
            </span>
            <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
              All Projects ({filtered.length})
            </h1>
            <p className="text-sm text-slate-600 mt-2">
              Sorted newest first—click any repository name for GitHub or 🔍 Preview to inspect inside a small popup.
            </p>
          </div>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by repo name, stack, or topic..."
            className="clay-pill px-4 py-2.5 text-sm font-semibold text-slate-800 outline-none w-full lg:w-80"
          />
        </div>

        <div className="flex flex-wrap gap-2 mt-6">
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
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((repo, idx) => (
          <ProjectCard
            key={repo.name}
            repo={repo}
            isNewest={category === "All" && !query && idx === 0}
            onPreview={setPreviewRepo}
          />
        ))}
      </div>

      <ProjectPreviewModal repo={previewRepo} onClose={() => setPreviewRepo(null)} />
    </PortfolioShell>
  );
}
