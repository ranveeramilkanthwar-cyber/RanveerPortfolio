"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import initialData from "@/data/portfolio-data.json";

const USERNAME = "ranveeramilkanthwar-cyber";

const CURATED_IMPORTANT_REPOS = new Set([
  "brinkpad-windows-touchpad",
  "photo-to-word-full-stencil-image",
  "arduino-street-automatic-light",
  "ppl-tracker-iot",
  "arduino-traffic-light",
  "invisible-meeting-cam",
  "kinetic-drop-camera-game",
  "3d-battel-game",
  "CyberRun-Game",
  "sheetflow-pro",
  "Foody-5",
  "india-km-guess-game",
  "Trio-ai",
  "wealthosco",
  "travel-suggest",
  "air-write",
  "air-mouse",
  "installow-bunny-guard",
  "smart-night-light-iiot",
]);

function categorizeRepo(name, lang, desc) {
  const text = `${name} ${lang || ""} ${desc || ""}`.toLowerCase();
  if (/brinkpad|touchpad|arduino|iot|iiot|traffic|night-light|passkey|tracker|c\+\+|c#/.test(text)) return "Hardware & IoT";
  if (/3d|game|battel|cyberrun|kinetic|three|puzzle|guess|atlas/.test(text)) return "3D & Games";
  if (/ai|cam|mouse|nivaran|foody|assistant|vision|python|pharma|sarva/.test(text)) return "AI & Vision";
  return "Web & Mobile";
}

export function getInitialPortfolio() {
  return initialData;
}

export function useLivePortfolioData() {
  const [data, setData] = useState(initialData);
  const [liveSynced, setLiveSynced] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const lastSyncMsRef = useRef(0);

  const syncLive = useCallback(async (force = false) => {
    const now = Date.now();
    if (!force && now - lastSyncMsRef.current < 15_000) return;
    lastSyncMsRef.current = now;
    setSyncing(true);

    try {
      const apiRes = await fetch(`/api/github${force ? "?fresh=1" : ""}`, { cache: "no-store" });
      if (apiRes.ok) {
        const live = await apiRes.json();
        if (live?.repos?.length) {
          setData(live);
          setLiveSynced(true);
          setSyncing(false);
          return;
        }
      }

      // Static/offline browser fallback using parallel public REST endpoints
      const [reposRes, eventsRes] = await Promise.allSettled([
        fetch(`https://api.github.com/users/${USERNAME}/repos?sort=created&direction=desc&per_page=100`, { cache: "no-store" }),
        fetch(`https://api.github.com/users/${USERNAME}/events/public?per_page=100`, { cache: "no-store" }),
      ]);

      let nextRepos = initialData.repos;
      const nextStats = { ...initialData.stats };
      const recentCommits = [...(initialData.recentCommits || [])];

      if (eventsRes.status === "fulfilled" && eventsRes.value.ok) {
        const events = await eventsRes.value.json();
        if (Array.isArray(events)) {
          for (const ev of events) {
            if (ev.type !== "PushEvent" || !ev.repo?.name) continue;
            const rName = ev.repo.name.split("/").pop();
            for (const c of ev.payload?.commits || []) {
              recentCommits.push({
                repo: rName,
                sha: c.sha,
                shortSha: (c.sha || "").slice(0, 7),
                message: (c.message || "").split("\n")[0].slice(0, 96),
                date: ev.created_at || "",
                url: `https://github.com/${USERNAME}/${rName}/commit/${c.sha}`,
              });
            }
          }
        }
      }

      if (reposRes.status === "fulfilled" && reposRes.value.ok) {
        const rawRepos = await reposRes.value.json();
        const staticByName = new Map(initialData.repos.map((r) => [r.name, r]));
        const langCounts = {};
        const merged = rawRepos
          .filter((r) => !r.fork && CURATED_IMPORTANT_REPOS.has(r.name))
          .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
          .map((r) => {
            const prev = staticByName.get(r.name);
            const lang = r.language || prev?.language || "Web";
            if (r.language) langCounts[lang] = (langCounts[lang] || 0) + 1;
            const rawSummary = prev?.summary || r.description || `${r.name} — built with ${lang} on GitHub.`;
            const summary = rawSummary.length > 130 ? `${rawSummary.slice(0, 127)}...` : rawSummary;
            return {
              name: r.name,
              url: r.html_url,
              homepage:
                r.homepage ||
                prev?.homepage ||
                (r.has_pages ? `https://${USERNAME}.github.io/${r.name}/` : "") ||
                (r.name === USERNAME ? `https://${USERNAME}.github.io/${USERNAME}/` : ""),
              dashboardUrl: prev?.dashboardUrl || "",
              language: lang,
              category: prev?.category || categorizeRepo(r.name, lang, summary),
              summary,
              createdAt: (r.created_at || "").slice(0, 10),
              pushedAt: (r.pushed_at || "").slice(0, 10),
              stars: r.stargazers_count || 0,
              commits: prev?.commits || 0,
              latestCommit: prev?.latestCommit || null,
              preview: prev?.preview || "",
            };
          });

        if (merged.length > 0) {
          nextRepos = merged;
          nextStats.totalRepos = merged.length;
          nextStats.totalCommits = merged.reduce((sum, r) => sum + (r.commits || 0), 0) || nextStats.totalCommits;
          nextStats.languages = Object.entries(langCounts)
            .sort((a, b) => b[1] - a[1])
            .map(([name, count]) => ({ name, count }));
        }
      }

      setData({
        ...initialData,
        fetchedAt: new Date().toISOString(),
        stats: nextStats,
        recentCommits: recentCommits.slice(0, 12),
        repos: nextRepos,
      });
      setLiveSynced(true);
    } catch {
      // Keep static snapshot gracefully
    } finally {
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    syncLive(false);
    const interval = setInterval(() => syncLive(true), 60_000);
    const onFocusOrVisible = () => {
      if (document.visibilityState === "visible") syncLive(false);
    };
    window.addEventListener("focus", onFocusOrVisible);
    document.addEventListener("visibilitychange", onFocusOrVisible);
    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", onFocusOrVisible);
      document.removeEventListener("visibilitychange", onFocusOrVisible);
    };
  }, [syncLive]);

  const refreshNow = useCallback(() => syncLive(true), [syncLive]);

  return { data, liveSynced, syncing, refreshNow };
}
