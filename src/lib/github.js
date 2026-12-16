"use client";
import { useEffect, useState } from "react";
import initialData from "@/data/portfolio-data.json";

const USERNAME = "ranveeramilkanthwar-cyber";

function categorizeRepo(name, lang, desc) {
  const text = `${name} ${lang || ""} ${desc || ""}`.toLowerCase();
  if (/arduino|iot|iiot|traffic|night-light|passkey|tracker|c\+\+/.test(text)) return "Hardware & IoT";
  if (/3d|game|battel|cyberrun|kinetic|three|puzzle|guess|atlas/.test(text)) return "3D & Games";
  if (/ai|cam|mouse|nivaran|foody|assistant|vision|python/.test(text)) return "AI & Vision";
  return "Web & Mobile";
}

export function getInitialPortfolio() {
  return initialData;
}

export function useLivePortfolioData() {
  const [data, setData] = useState(initialData);
  const [liveSynced, setLiveSynced] = useState(false);

  useEffect(() => {
    let active = true;

    async function syncLive() {
      try {
        const [reposRes, contribRes] = await Promise.allSettled([
          fetch(`https://api.github.com/users/${USERNAME}/repos?sort=created&direction=desc&per_page=100`),
          fetch(`https://github-contributions-api.jogruber.de/v4/${USERNAME}?y=last`),
        ]);

        if (!active) return;

        let nextRepos = data.repos;
        let nextStats = { ...data.stats };

        if (reposRes.status === "fulfilled" && reposRes.value.ok) {
          const rawRepos = await reposRes.value.json();
          const staticByName = new Map(initialData.repos.map((r) => [r.name, r]));
          const langCounts = {};
          const merged = rawRepos
            .filter((r) => !r.fork)
            .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
            .map((r) => {
              const prev = staticByName.get(r.name);
              const lang = r.language || prev?.language || "Web";
              if (r.language) langCounts[r.language] = (langCounts[r.language] || 0) + 1;
              const rawSummary = prev?.summary || r.description || `${r.name} — built with ${lang} on GitHub.`;
              const summary = rawSummary.length > 130 ? `${rawSummary.slice(0, 127)}...` : rawSummary;
              return {
                name: r.name,
                url: r.html_url,
                homepage:
                  (r.homepage && !/sheetflow-pro|ai-portfolio-hub|CyberRun-Game/i.test(r.homepage) ? r.homepage : "") ||
                  prev?.homepage ||
                  (r.has_pages && !/sheetflow-pro|ai-portfolio-hub|CyberRun-Game|Word-image/i.test(r.name)
                    ? `https://${USERNAME}.github.io/${r.name}/`
                    : "") ||
                  (r.name === USERNAME ? `https://${USERNAME}.github.io/${USERNAME}/` : ""),
                dashboardUrl: prev?.dashboardUrl || "",
                language: lang,
                category: prev?.category || categorizeRepo(r.name, lang, summary),
                summary,
                createdAt: (r.created_at || "").slice(0, 10),
                pushedAt: (r.pushed_at || "").slice(0, 10),
                stars: r.stargazers_count || 0,
                preview: prev?.preview || "",
              };
            });

          if (merged.length > 0) {
            nextRepos = merged;
            nextStats.totalRepos = merged.length;
            nextStats.languages = Object.entries(langCounts)
              .sort((a, b) => b[1] - a[1])
              .map(([name, count]) => ({ name, count }));
          }
        }

        if (contribRes.status === "fulfilled" && contribRes.value.ok) {
          const cJson = await contribRes.value.json();
          if (cJson?.contributions?.length) {
            const total = cJson.total?.lastYear ?? cJson.contributions.reduce((s, d) => s + d.count, 0);
            nextStats.totalContributions = total;
            nextStats.activeDays = cJson.contributions.filter((d) => d.count > 0).length;
          }
        }

        setData({
          ...initialData,
          stats: nextStats,
          repos: nextRepos,
        });
        setLiveSynced(true);
      } catch {
        // Keep static snapshot gracefully
      }
    }

    syncLive();
    return () => {
      active = false;
    };
  }, []);

  return { data, liveSynced };
}
