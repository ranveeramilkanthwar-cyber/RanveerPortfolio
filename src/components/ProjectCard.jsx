"use client";

const CATEGORY_GRADIENTS = {
  "Hardware & IoT": "from-emerald-100 via-teal-50 to-sky-100 text-emerald-800",
  "AI & Vision": "from-indigo-100 via-purple-50 to-sky-100 text-indigo-800",
  "3D & Games": "from-rose-100 via-pink-50 to-amber-100 text-rose-800",
  "Web & Mobile": "from-sky-100 via-blue-50 to-indigo-100 text-sky-800",
};

export default function ProjectCard({ repo, isNewest = false, onPreview }) {
  const catStyle = CATEGORY_GRADIENTS[repo.category] || CATEGORY_GRADIENTS["Web & Mobile"];

  return (
    <article className="clay-card clay-card-hover p-5 flex flex-col justify-between gap-4">
      <div>
        <button
          type="button"
          onClick={() => onPreview && onPreview(repo)}
          className="block w-full text-left rounded-2xl overflow-hidden border-2 border-white shadow-sm mb-4 bg-white/70 aspect-[16/9] cursor-pointer"
          aria-label={`Preview ${repo.name}`}
        >
          {repo.preview ? (
            <img
              src={repo.preview}
              alt={`${repo.name} preview`}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className={`w-full h-full bg-gradient-to-br ${catStyle} p-5 flex flex-col justify-between`}>
              <div className="flex items-center justify-between">
                <span className="clay-pill px-3 py-1 text-[11px] font-extrabold">{repo.category}</span>
                <span className="clay-pill px-3 py-1 text-[11px] font-bold">{repo.language}</span>
              </div>
              <div>
                <p className="text-lg font-black text-slate-900 truncate">{repo.name}</p>
                <p className="text-xs font-semibold text-slate-600 mt-0.5">Click to preview inside popup</p>
              </div>
            </div>
          )}
        </button>

        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-1.5 flex-wrap">
            {isNewest && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-gradient-to-r from-pink-500 to-indigo-500 text-white shadow-sm">
                NEWEST
              </span>
            )}
            <span className="clay-pill px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">
              {repo.category}
            </span>
            <span className="clay-pill px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
              {repo.language}
            </span>
          </div>
          <span className="text-[11px] font-semibold text-slate-500">{repo.createdAt}</span>
        </div>

        <h3 className="text-lg font-black text-slate-900 leading-snug">
          <a
            href={repo.url}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-indigo-600 transition-colors inline-flex items-center gap-1.5"
          >
            <span>{repo.name}</span>
            <span className="text-indigo-500 text-sm">↗</span>
          </a>
        </h3>

        <p className="text-sm text-slate-600 mt-2 leading-relaxed line-clamp-3">
          {repo.summary}
        </p>
      </div>

      <div className="pt-2 flex flex-wrap items-center gap-2 border-t border-slate-200/60">
        <a
          href={repo.url}
          target="_blank"
          rel="noopener noreferrer"
          className="clay-btn-soft px-3 py-1.5 text-xs font-extrabold text-indigo-700 inline-flex items-center gap-1"
        >
          <span>{repo.name}</span>
          <span>↗</span>
        </a>
        {onPreview && (
          <button
            type="button"
            onClick={() => onPreview(repo)}
            className="clay-btn-soft px-3 py-1.5 text-xs font-extrabold text-teal-700 cursor-pointer"
          >
            🔍 Preview
          </button>
        )}
        {repo.homepage && (
          <a
            href={repo.homepage}
            target="_blank"
            rel="noopener noreferrer"
            className="clay-btn-primary px-3 py-1.5 text-xs font-extrabold inline-flex items-center gap-1"
          >
            <span>Live</span>
            <span>↗</span>
          </a>
        )}
      </div>
    </article>
  );
}
