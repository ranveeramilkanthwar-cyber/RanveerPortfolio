"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

export const ACCENT_THEMES = [
  { id: "orange", label: "Flame", swatch: "#ff6b1a" },
  { id: "cyan", label: "Cyber", swatch: "#22d3ee" },
  { id: "purple", label: "Neon", swatch: "#a855f7" },
  { id: "emerald", label: "Matrix", swatch: "#10b981" },
];

export function applyAccentTheme(themeId) {
  if (typeof document === "undefined") return;
  const valid = ACCENT_THEMES.some((t) => t.id === themeId) ? themeId : "orange";
  if (valid === "orange") document.documentElement.removeAttribute("data-accent");
  else document.documentElement.setAttribute("data-accent", valid);
  try {
    localStorage.setItem("ranveer-accent-theme", valid);
  } catch {}
}

export default function FunkyCommandTerminal({ open, onClose, data, theme, setTheme, refreshNow }) {
  const router = useRouter();
  const [cmd, setCmd] = useState("");
  const [lines, setLines] = useState([
    "RANVEER.OS // IT Student Dev Terminal v2.1",
    "Type `help` for commands (stats, repos, commits, resume, theme cyan|purple|emerald|orange, audit, open <repo>).",
  ]);
  const inputRef = useRef(null);
  const logRef = useRef(null);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 40);
  }, [open]);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [lines]);

  if (!open) return null;

  const st = data?.stats || {};
  const auto = data?.automation || {};
  const repos = data?.repos || [];

  function pushOut(entries) {
    setLines((prev) => [...prev, ...(Array.isArray(entries) ? entries : [entries])].slice(-40));
  }

  function handleRun(e) {
    e.preventDefault();
    const raw = cmd.trim();
    if (!raw) return;
    setCmd("");
    pushOut(`$ ${raw}`);
    const parts = raw.split(/\s+/);
    const base = parts[0].toLowerCase();
    const arg = parts.slice(1).join(" ").trim();

    if (base === "help") {
      pushOut([
        "Commands:",
        "  stats            - Live repos, commits, contributions & streak",
        "  repos            - Top 6 newest repositories with commit counts",
        "  commits          - Latest 5 live commits across GitHub",
        "  audit            - Every-6-hour automation & Pages health status",
        "  theme <id>       - orange | cyan | purple | emerald",
        "  open <repo>      - Launch repo live site or GitHub page",
        "  resume | about | projects | contact - Navigate routes",
        "  clear            - Clear terminal output",
      ]);
      return;
    }
    if (base === "clear") {
      setLines(["RANVEER.OS Terminal cleared. Type `help`."]);
      return;
    }
    if (base === "stats") {
      pushOut(
        `Repos: ${st.totalRepos || repos.length} | Commits: ${st.totalCommits || st.totalContributions} | Contributions: ${st.totalContributions} | Streak: ${st.longestStreak}d | Role: B.Tech/B.E. IT Student`
      );
      return;
    }
    if (base === "audit") {
      pushOut([
        `Schedule: ${auto.schedule || "Every 6 Hours (0 */6 * * *) + Real-Time API"}`,
        `Checked: ${auto.reposChecked || repos.length} repos | Live Pages: ${auto.livePagesCount || 0} | Status: ${auto.healthStatus || "OPERATIONAL"}`,
        `Last Snapshot: ${auto.lastAuditAt || data?.fetchedAt || "Live"}`,
      ]);
      refreshNow && refreshNow();
      return;
    }
    if (base === "repos") {
      pushOut(
        repos.slice(0, 6).map((r) => `• ${r.name} [${r.language}] (${r.commits || 0}c) -> ${r.homepage || r.url}`)
      );
      return;
    }
    if (base === "commits") {
      const cs = data?.recentCommits || [];
      pushOut(
        cs.slice(0, 5).map((c) => `• [${c.repo}] ${c.shortSha || "commit"}: ${c.message}`)
      );
      return;
    }
    if (base === "theme") {
      const next = arg.toLowerCase();
      if (ACCENT_THEMES.some((t) => t.id === next)) {
        setTheme(next);
        pushOut(`Accent theme switched to '${next}' ✨`);
      } else {
        pushOut(`Available themes: orange, cyan, purple, emerald (current: ${theme})`);
      }
      return;
    }
    if (base === "open" && arg) {
      const match = repos.find((r) => r.name.toLowerCase().includes(arg.toLowerCase()));
      if (match) {
        const target = match.dashboardUrl || match.homepage || match.url;
        pushOut(`Opening ${match.name} -> ${target}`);
        window.open(target, "_blank", "noopener,noreferrer");
      } else {
        pushOut(`No repo matching '${arg}' found.`);
      }
      return;
    }
    if (["resume", "projects", "about", "contact", "home"].includes(base)) {
      const path = base === "home" ? "/" : `/${base}`;
      pushOut(`Navigating to ${path}...`);
      onClose();
      router.push(path);
      return;
    }
    pushOut(`Unknown command '${raw}'. Type \`help\` for available commands.`);
  }

  return (
    <div
      data-no-print="true"
      className="fixed inset-0 z-[110] bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="dev-glass w-full max-w-2xl overflow-hidden border border-white/15 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between bg-white/[0.03]">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            <span className="ml-2 font-mono text-xs text-white/75 font-bold">
              RANVEER.OS // Live Dev Terminal (Ctrl+K)
            </span>
          </div>
          <button type="button" onClick={onClose} className="dev-btn-ghost px-2.5 py-1 text-xs font-mono">
            ESC
          </button>
        </div>

        <div ref={logRef} className="p-4 h-72 overflow-y-auto custom-scroll font-mono text-xs space-y-1.5 bg-black/60 text-cyan-200/90">
          {lines.map((line, i) => (
            <div key={i} className={line.startsWith("$") ? "text-amber-300 font-bold" : "break-all"}>
              {line}
            </div>
          ))}
        </div>

        <form onSubmit={handleRun} className="p-3 border-t border-white/10 flex items-center gap-2 bg-black/80">
          <span className="font-mono text-xs text-emerald-400 font-bold shrink-0">ranveer@it:~$</span>
          <input
            ref={inputRef}
            type="text"
            value={cmd}
            onChange={(e) => setCmd(e.target.value)}
            placeholder="Type stats, audit, resume, theme cyan, open kinetic..."
            className="flex-1 bg-transparent outline-none font-mono text-xs text-white placeholder:text-white/35"
          />
          <button type="submit" className="dev-btn-primary px-3.5 py-1.5 text-[11px] font-mono">
            Run ↵
          </button>
        </form>
      </div>
    </div>
  );
}
