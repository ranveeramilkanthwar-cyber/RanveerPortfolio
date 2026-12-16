"use client";
import { useEffect, useState } from "react";

export default function ProjectPreviewModal({ repo, onClose }) {
  const [readme, setReadme] = useState("");
  const [loadingReadme, setLoadingReadme] = useState(false);

  useEffect(() => {
    if (!repo || repo.homepage || repo.name === "arduino-traffic-light") return;
    setLoadingReadme(true);
    setReadme("");
    fetch(`https://raw.githubusercontent.com/ranveeramilkanthwar-cyber/${repo.name}/main/README.md`)
      .then((r) => (r.ok ? r.text() : fetch(`https://raw.githubusercontent.com/ranveeramilkanthwar-cyber/${repo.name}/master/README.md`).then((r2) => (r2.ok ? r2.text() : ""))))
      .then((txt) => setReadme(txt ? txt.slice(0, 3200) : ""))
      .catch(() => {})
      .finally(() => setLoadingReadme(false));
  }, [repo]);

  if (!repo) return null;

  return (
    <div
      className="fixed inset-0 z-[100] bg-slate-900/45 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="clay-card w-full max-w-4xl max-h-[88vh] overflow-y-auto p-5 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
          <div>
            <span className="clay-pill px-3 py-1 text-[10.5px] font-extrabold text-indigo-700 inline-block mb-1.5">
              {repo.category} · {repo.language} · {repo.createdAt}
            </span>
            <h3 className="text-2xl font-black text-slate-900">{repo.name}</h3>
            <p className="text-sm text-slate-600 mt-1">{repo.summary}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href={repo.url}
              target="_blank"
              rel="noopener noreferrer"
              className="clay-btn-soft px-3.5 py-2 text-xs font-extrabold text-indigo-700"
            >
              {repo.name} ↗
            </a>
            {repo.homepage && (
              <a
                href={repo.homepage}
                target="_blank"
                rel="noopener noreferrer"
                className="clay-btn-primary px-3.5 py-2 text-xs font-extrabold"
              >
                Open Fullscreen ↗
              </a>
            )}
            <button type="button" onClick={onClose} className="clay-btn-soft px-3.5 py-2 text-xs font-extrabold cursor-pointer">
              ✕ Close
            </button>
          </div>
        </div>

        {repo.name === "arduino-traffic-light" ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <img src="/previews/traffic-light-dashboard.png" alt="Dashboard" className="rounded-2xl border-2 border-white shadow-md w-full" />
              <img src="/previews/traffic-light-wiring.png" alt="Wiring" className="rounded-2xl border-2 border-white shadow-md w-full" />
            </div>
            <img src="/previews/traffic-light-timing.png" alt="Timing" className="rounded-2xl border-2 border-white shadow-md w-full" />
          </div>
        ) : repo.homepage ? (
          <div className="rounded-2xl overflow-hidden border-2 border-white bg-white shadow-inner">
            <iframe src={repo.homepage} title={repo.name} className="w-full h-[440px]" />
          </div>
        ) : (
          <div className="space-y-4">
            {repo.preview && (
              <img src={repo.preview} alt={repo.name} className="rounded-2xl border-2 border-white shadow-md max-h-72 mx-auto" />
            )}
            <div className="rounded-2xl bg-white/90 border-2 border-white p-4 text-xs text-slate-700 font-mono whitespace-pre-wrap max-h-72 overflow-y-auto">
              {loadingReadme ? "Fetching README from GitHub..." : readme || `${repo.summary}\n\nOpen repository on GitHub: ${repo.url}`}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
