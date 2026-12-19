"use client";
import { useMemo, useState } from "react";
import PortfolioShell from "@/components/PortfolioShell";
import ProjectCard from "@/components/ProjectCard";
import ProjectPreviewModal from "@/components/ProjectPreviewModal";
import { useLivePortfolioData } from "@/lib/github";

const CATEGORIES = ["All", "Systems & Security", "AI & Vision", "3D & Games", "Web & Mobile"];

export default function ProjectsPage() {
  const { data, liveSynced, syncing, refreshNow } = useLivePortfolioData();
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
      <div className="max-w-7xl mx-auto px-5 sm:px-10 md:px-16 pt-28 pb-16">
        <section className="dev-glass p-6 sm:p-10 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="dev-pill px-3.5 py-1 text-[10px] font-mono uppercase tracking-widest text-[#ff6b1a] inline-block">
                  {liveSynced ? "LIVE GITHUB DIRECTORY" : "REPOSITORY ARCHIVE"}
                </span>
                <span className="dev-pill px-3 py-1 text-[10px] font-mono text-white/75">
                  {data.stats.totalRepos} Repos · {data.stats.totalCommits ?? data.stats.totalContributions} Commits · {data.stats.totalContributions} Contributions
                </span>
                <button
                  type="button"
                  onClick={refreshNow}
                  className="dev-pill px-3 py-1 text-[10px] font-mono text-cyan-300 hover:text-cyan-200 cursor-pointer"
                >
                  {syncing ? "Syncing..." : "Sync Now ↻"}
                </button>
              </div>
              <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
                All Projects <span className="ghost">({filtered.length})</span>
              </h1>
              <p className="text-xs sm:text-sm text-white/60 mt-2">
                Newest builds first—click any repo name for GitHub or open the interactive popup preview directly in place.
              </p>
            </div>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by repo name, stack, or topic..."
              className="dev-pill px-4 py-2.5 text-xs sm:text-sm text-white placeholder:text-white/40 bg-white/5 outline-none focus:border-[#ff6b1a] w-full lg:w-80"
            />
          </div>

          <div className="flex flex-wrap gap-2 mt-6">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  category === cat ? "dev-btn-primary" : "dev-btn-ghost text-white/75"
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
      </div>

      <ProjectPreviewModal repo={previewRepo} onClose={() => setPreviewRepo(null)} />
    </PortfolioShell>
  );
}
