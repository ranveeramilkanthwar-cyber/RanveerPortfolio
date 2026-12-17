"use client";

export default function ProjectCard({ repo, isNewest = false, onPreview }) {
  const interactiveHref = repo.dashboardUrl || repo.homepage;
  const hasRealShot = Boolean(repo.preview);

  return (
    <article className="dev-glass dev-card-hover group overflow-hidden flex flex-col justify-between">
      <div>
        <button
          type="button"
          onClick={() => onPreview && onPreview(repo)}
          className="relative block w-full text-left overflow-hidden bg-[#101218] aspect-[16/10] border-b border-white/10"
          aria-label={`Launch ${repo.name}`}
        >
          {hasRealShot ? (
            <img
              src={repo.preview}
              alt={`${repo.name} homepage or dashboard preview`}
              className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#111520] via-[#171c28] to-[#0c1018] p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="dev-pill px-3 py-1 text-[10px] font-mono uppercase tracking-widest text-[#ff6b1a]">
                  {repo.category}
                </span>
                <span className="dev-pill px-3 py-1 text-[10px] font-mono text-white/70">
                  {repo.language}
                </span>
              </div>
              <div>
                <p className="text-xl font-black text-white truncate">{repo.name}</p>
                <p className="text-xs text-white/50 mt-1 line-clamp-2">{repo.summary}</p>
              </div>
            </div>
          )}

          {/* Hover Launch Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 group-hover:opacity-95 transition-opacity flex items-end justify-between p-3.5">
            <span className="dev-pill px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-white/85">
              {interactiveHref ? "● Live Interactive" : "◎ Code & Docs"}
            </span>
            <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#ff6b1a] text-black translate-y-1 group-hover:translate-y-0 transition-transform">
              {interactiveHref ? "Use App ▶" : "Inspect ▶"}
            </span>
          </div>
        </button>

        <div className="p-5 pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-1.5 flex-wrap">
              {isNewest && (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black tracking-wider uppercase bg-[#ff6b1a] text-black">
                  Newest
                </span>
              )}
              <span className="dev-pill px-2.5 py-0.5 text-[10px] font-mono text-cyan-300">
                {repo.category}
              </span>
              <span className="dev-pill px-2.5 py-0.5 text-[10px] font-mono text-white/70">
                {repo.language}
              </span>
            </div>
            <div className="flex items-center gap-2 font-mono text-[11px] text-white/45">
              {typeof repo.commits === "number" && repo.commits > 0 && (
                <span className="text-emerald-400/90">{repo.commits}c</span>
              )}
              <span>{repo.createdAt}</span>
            </div>
          </div>

          <h3 className="text-lg font-extrabold text-white tracking-tight">
            <a
              href={repo.url}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#ff6b1a] transition-colors inline-flex items-center gap-1.5"
            >
              <span>{repo.name}</span>
              <span className="text-[#ff6b1a] text-sm">↗</span>
            </a>
          </h3>

          <p className="text-xs sm:text-sm text-white/65 mt-2 leading-relaxed line-clamp-2">
            {repo.summary}
          </p>
        </div>
      </div>

      <div className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10">
        <a
          href={repo.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-mono text-white/65 hover:text-[#ff6b1a] transition-colors truncate max-w-[55%]"
        >
          {repo.name} ↗
        </a>
        {onPreview && (
          <button
            type="button"
            onClick={() => onPreview(repo)}
            className="dev-btn-ghost px-3.5 py-1.5 text-[11px] font-bold"
          >
            {interactiveHref ? "Open App ▶" : "Preview"}
          </button>
        )}
      </div>
    </article>
  );
}
