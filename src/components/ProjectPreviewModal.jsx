"use client";
import { useEffect, useState } from "react";

export default function ProjectPreviewModal({ repo, onClose }) {
  const [readme, setReadme] = useState("");
  const [loadingReadme, setLoadingReadme] = useState(false);
  const [tab, setTab] = useState("live");

  const interactiveSrc = repo ? (repo.dashboardUrl || repo.homepage || "") : "";

  useEffect(() => {
    if (!repo) return;
    setTab(interactiveSrc ? "live" : "docs");
    setLoadingReadme(true);
    setReadme("");
    fetch(`https://raw.githubusercontent.com/ranveeramilkanthwar-cyber/${repo.name}/main/README.md`)
      .then((r) =>
        r.ok
          ? r.text()
          : fetch(`https://raw.githubusercontent.com/ranveeramilkanthwar-cyber/${repo.name}/master/README.md`).then((r2) =>
              r2.ok ? r2.text() : ""
            )
      )
      .then((txt) => setReadme(txt ? txt.slice(0, 4200) : ""))
      .catch(() => {})
      .finally(() => setLoadingReadme(false));
  }, [repo, interactiveSrc]);

  if (!repo) return null;

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="dev-glass w-full max-w-5xl max-h-[92vh] overflow-y-auto p-4 sm:p-6 custom-scroll"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
          <div className="min-w-0 flex-1">
            <span className="dev-pill px-3 py-1 text-[10px] font-mono uppercase tracking-widest text-[#ff6b1a] inline-block mb-1.5">
              {repo.category} · {repo.language}{typeof repo.commits === "number" && repo.commits > 0 ? ` · ${repo.commits} commits` : ""} · {repo.createdAt}
            </span>
            <h3 className="text-xl sm:text-2xl font-black text-white truncate">{repo.name}</h3>
            <p className="text-xs sm:text-sm text-white/65 mt-1">{repo.summary}</p>
            {repo.latestCommit?.message && (
              <p className="text-[11px] font-mono text-cyan-300/90 mt-1 truncate">
                Latest commit ({repo.latestCommit.shortSha}): {repo.latestCommit.message}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {interactiveSrc && (
              <div className="dev-pill p-0.5 flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setTab("live")}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                    tab === "live" ? "bg-[#ff6b1a] text-black" : "text-white/70 hover:text-white"
                  }`}
                >
                  Interactive UI
                </button>
                <button
                  type="button"
                  onClick={() => setTab("docs")}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                    tab === "docs" ? "bg-[#ff6b1a] text-black" : "text-white/70 hover:text-white"
                  }`}
                >
                  Architecture
                </button>
              </div>
            )}
            <a
              href={repo.url}
              target="_blank"
              rel="noopener noreferrer"
              className="dev-btn-ghost px-3.5 py-1.5 text-xs"
            >
              {repo.name} ↗
            </a>
            {interactiveSrc && (
              <a
                href={interactiveSrc}
                target="_blank"
                rel="noopener noreferrer"
                className="dev-btn-primary px-3.5 py-1.5 text-xs"
              >
                Fullscreen ↗
              </a>
            )}
            <button type="button" onClick={onClose} className="dev-btn-ghost px-3 py-1.5 text-xs">
              ✕
            </button>
          </div>
        </div>

        {tab === "live" && interactiveSrc ? (
          <div className="rounded-2xl overflow-hidden border border-white/15 bg-[#0a0c10] shadow-2xl">
            <iframe
              src={interactiveSrc}
              title={`${repo.name} Live Application`}
              className="w-full h-[58vh] sm:h-[64vh] bg-white"
              allow="camera; microphone; serial; accelerometer; gyroscope"
            />
          </div>
        ) : (
          <div className="space-y-4">
            {repo.preview && (
              <img
                src={repo.preview}
                alt={repo.name}
                className="rounded-2xl border border-white/15 w-full max-h-[360px] object-cover object-top"
              />
            )}
            <div className="rounded-2xl bg-black/55 border border-white/10 p-4 text-xs text-white/80 font-mono whitespace-pre-wrap max-h-72 overflow-y-auto custom-scroll">
              {loadingReadme
                ? "Loading live README.md from GitHub..."
                : readme || `${repo.summary}\n\nRepository: ${repo.url}`}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
