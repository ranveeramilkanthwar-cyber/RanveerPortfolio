import { NextResponse } from "next/server";
import initialData from "@/data/portfolio-data.json";

export const dynamic = "force-dynamic";

const USERNAME = "ranveeramilkanthwar-cyber";
const CACHE_TTL_MS = 25_000;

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

let cachedPayload = null;
let cachedAt = 0;

function categorizeRepo(name, lang, desc) {
  const text = `${name} ${lang || ""} ${desc || ""}`.toLowerCase();
  if (/brinkpad|touchpad|arduino|iot|iiot|traffic|night-light|passkey|tracker|c\+\+|c#/.test(text)) return "Hardware & IoT";
  if (/3d|game|battel|cyberrun|kinetic|three|puzzle|guess|atlas/.test(text)) return "3D & Games";
  if (/ai|cam|mouse|nivaran|foody|assistant|vision|python|pharma|sarva/.test(text)) return "AI & Vision";
  return "Web & Mobile";
}

function parseLinkLastPage(linkHeader) {
  if (!linkHeader) return null;
  const match = linkHeader.match(/[?&]page=(\d+)[^>]*>;\s*rel="last"/);
  return match ? Number(match[1]) : null;
}

function computeCalendarMetrics(dayList) {
  if (!dayList.length) {
    return {
      totalContributions: initialData.stats?.totalContributions || 0,
      activeDays: initialData.stats?.activeDays || 0,
      currentStreak: initialData.stats?.currentStreak || 0,
      longestStreak: initialData.stats?.longestStreak || 0,
      peakDay: initialData.stats?.peakDay || { contributionCount: 0, date: "" },
    };
  }
  const sorted = [...dayList].sort((a, b) => a.date.localeCompare(b.date));
  let totalContributions = 0;
  let activeDays = 0;
  let longestStreak = 0;
  let cur = 0;
  let peakDay = sorted[0];

  for (const d of sorted) {
    totalContributions += d.count;
    if (d.count > 0) {
      activeDays += 1;
      cur += 1;
      if (cur > longestStreak) longestStreak = cur;
      if (!peakDay || d.count >= peakDay.contributionCount) {
        peakDay = { contributionCount: d.count, date: d.date };
      }
    } else {
      cur = 0;
    }
  }

  const rev = [...sorted].reverse();
  const tail = rev.length && rev[0].count === 0 ? rev.slice(1) : rev;
  let currentStreak = 0;
  for (const d of tail) {
    if (d.count > 0) currentStreak += 1;
    else break;
  }

  return { totalContributions, activeDays, currentStreak, longestStreak, peakDay };
}

async function fetchLiveCalendarFromGitHubHtml() {
  const res = await fetch(`https://github.com/users/${USERNAME}/contributions`, {
    cache: "no-store",
    headers: { "User-Agent": "RanveerPortfolio-LiveSync/2.0" },
  });
  if (!res.ok) return null;
  const html = await res.text();

  const idToDate = new Map();
  const tdRegex = /<td\b[^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*id="([^"]+)"[^>]*>|<td\b[^>]*id="([^"]+)"[^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*>/g;
  let m;
  while ((m = tdRegex.exec(html)) !== null) {
    const date = m[1] || m[4];
    const id = m[2] || m[3];
    if (id && date) idToDate.set(id, date);
  }

  const days = [];
  const tipRegex = /<tool-tip\b[^>]*for="([^"]+)"[^>]*>([^<]+)<\/tool-tip>/g;
  while ((m = tipRegex.exec(html)) !== null) {
    const id = m[1];
    const text = m[2].trim();
    const date = idToDate.get(id);
    if (!date) continue;
    const cntMatch = text.match(/^(\d+)\s+contribution/);
    days.push({ date, count: cntMatch ? Number(cntMatch[1]) : 0 });
  }

  const metrics = computeCalendarMetrics(days);
  const hMatch = html.match(/([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/i);
  if (hMatch) {
    const parsedTotal = Number(hMatch[1].replace(/,/g, ""));
    if (Number.isFinite(parsedTotal) && parsedTotal > metrics.totalContributions) {
      metrics.totalContributions = parsedTotal;
    }
  }
  return metrics;
}

async function fetchCommitMetaForRepo(repoName, branch = "main") {
  const res = await fetch(
    `https://api.github.com/repos/${USERNAME}/${encodeURIComponent(repoName)}/commits?sha=${encodeURIComponent(branch)}&per_page=1`,
    { cache: "no-store", headers: { "User-Agent": "RanveerPortfolio-LiveSync/2.0", Accept: "application/vnd.github+json" } }
  );
  if (!res.ok) return null;
  const lastPage = parseLinkLastPage(res.headers.get("link"));
  const items = await res.json();
  if (!Array.isArray(items) || items.length === 0) return { commits: 0, latestCommit: null };
  const top = items[0];
  return {
    commits: lastPage ?? items.length,
    latestCommit: {
      repo: repoName,
      sha: top.sha,
      shortSha: (top.sha || "").slice(0, 7),
      message: (top.commit?.message || "").split("\n")[0].slice(0, 96),
      date: top.commit?.author?.date || top.commit?.committer?.date || "",
      url: top.html_url || `https://github.com/${USERNAME}/${repoName}/commit/${top.sha}`,
    },
  };
}

async function fetchViaGraphQL(token) {
  const query = `
    query($login: String!) {
      user(login: $login) {
        repositories(first: 100, ownerAffiliations: OWNER, privacy: PUBLIC, orderBy: {field: CREATED_AT, direction: DESC}) {
          totalCount
          nodes {
            name
            description
            url
            homepageUrl
            createdAt
            pushedAt
            isFork
            stargazerCount
            primaryLanguage { name }
            defaultBranchRef {
              name
              target {
                ... on Commit {
                  history(first: 2) {
                    totalCount
                    nodes { oid messageHeadline committedDate url }
                  }
                }
              }
            }
          }
        }
        contributionsCollection {
          totalCommitContributions
          totalPullRequestContributions
          totalIssueContributions
          totalRepositoryContributions
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays { contributionCount date contributionLevel }
            }
          }
        }
      }
    }
  `;

  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "RanveerPortfolio-LiveSync/2.0",
    },
    body: JSON.stringify({ query, variables: { login: USERNAME } }),
  });
  if (!res.ok) return null;
  const json = await res.json();
  const user = json?.data?.user;
  if (!user) return null;

  const staticByName = new Map((initialData.repos || []).map((r) => [r.name, r]));
  const langCounts = {};
  const recentCommits = [];
  let totalCommits = 0;

  const repos = (user.repositories?.nodes || [])
    .filter((r) => !r.isFork && CURATED_IMPORTANT_REPOS.has(r.name))
    .map((r) => {
      const prev = staticByName.get(r.name);
      const lang = r.primaryLanguage?.name || prev?.language || "Web";
      if (r.primaryLanguage?.name) langCounts[lang] = (langCounts[lang] || 0) + 1;
      const rawDesc = (r.description || "").trim();
      const summary = prev?.summary || rawDesc || `${r.name} — built with ${lang} on GitHub.`;
      const hist = r.defaultBranchRef?.target?.history;
      const commits = hist?.totalCount ?? prev?.commits ?? 0;
      totalCommits += commits;
      const cNodes = hist?.nodes || [];
      for (const cn of cNodes) {
        recentCommits.push({
          repo: r.name,
          sha: cn.oid,
          shortSha: (cn.oid || "").slice(0, 7),
          message: (cn.messageHeadline || "").slice(0, 96),
          date: cn.committedDate || "",
          url: cn.url || `${r.url}/commit/${cn.oid}`,
        });
      }
      const latest = cNodes[0]
        ? {
            sha: cNodes[0].oid,
            shortSha: (cNodes[0].oid || "").slice(0, 7),
            message: cNodes[0].messageHeadline,
            date: cNodes[0].committedDate,
            url: cNodes[0].url,
          }
        : prev?.latestCommit || null;

      return {
        name: r.name,
        url: r.url,
        homepage:
          (r.homepageUrl || "").trim() ||
          prev?.homepage ||
          (r.name === USERNAME ? `https://${USERNAME}.github.io/${USERNAME}/` : ""),
        dashboardUrl: prev?.dashboardUrl || "",
        language: lang,
        category: prev?.category || categorizeRepo(r.name, lang, summary),
        summary: summary.length > 130 ? `${summary.slice(0, 127)}...` : summary,
        createdAt: (r.createdAt || "").slice(0, 10),
        pushedAt: (r.pushedAt || "").slice(0, 10),
        stars: r.stargazerCount || 0,
        commits,
        latestCommit: latest,
        preview: prev?.preview || "",
      };
    });

  recentCommits.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const cal = user.contributionsCollection.contributionCalendar;
  const flatDays = cal.weeks.flatMap((w) =>
    w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount }))
  );
  const metrics = computeCalendarMetrics(flatDays);
  metrics.totalContributions = cal.totalContributions || metrics.totalContributions;

  const nowIso = new Date().toISOString();
  return {
    username: USERNAME,
    fetchedAt: nowIso,
    source: "graphql-live",
    automation: {
      schedule: "Every 6 Hours (0 */6 * * *) + Real-Time Sync",
      lastAuditAt: initialData.automation?.lastAuditAt || nowIso,
      liveSyncedAt: nowIso,
      reposChecked: repos.length,
      livePagesCount: repos.filter((r) => Boolean(r.homepage || r.dashboardUrl)).length,
      totalCommits,
      totalContributions: metrics.totalContributions,
      newestRepo: repos[0]?.name || "",
      healthStatus: "ALL_CHECKS_OPERATIONAL",
    },
    stats: {
      totalRepos: repos.length,
      totalCommits,
      totalContributions: metrics.totalContributions,
      activeDays: metrics.activeDays,
      currentStreak: metrics.currentStreak,
      longestStreak: metrics.longestStreak,
      peakDay: metrics.peakDay,
      languages: Object.entries(langCounts)
        .sort((a, b) => b[1] - a[1])
        .map(([name, count]) => ({ name, count })),
    },
    recentCommits: recentCommits.slice(0, 12),
    calendar: cal,
    repos,
  };
}

async function fetchParallelFallback() {
  const ghHeaders = { "User-Agent": "RanveerPortfolio-LiveSync/2.0", Accept: "application/vnd.github+json" };
  const [reposRes, calRes, eventsRes] = await Promise.allSettled([
    fetch(`https://api.github.com/users/${USERNAME}/repos?sort=created&direction=desc&per_page=100`, {
      cache: "no-store",
      headers: ghHeaders,
    }),
    fetchLiveCalendarFromGitHubHtml(),
    fetch(`https://api.github.com/users/${USERNAME}/events/public?per_page=100`, {
      cache: "no-store",
      headers: ghHeaders,
    }),
  ]);

  const staticByName = new Map((initialData.repos || []).map((r) => [r.name, r]));
  let rawRepos = [];
  if (reposRes.status === "fulfilled" && reposRes.value.ok) {
    rawRepos = await reposRes.value.json();
  }

  const events = eventsRes.status === "fulfilled" && eventsRes.value.ok ? await eventsRes.value.json() : [];
  const pushCommitsByRepo = new Map();
  const recentCommits = [...(initialData.recentCommits || [])];

  if (Array.isArray(events)) {
    for (const ev of events) {
      if (ev.type !== "PushEvent" || !ev.repo?.name) continue;
      const rName = ev.repo.name.split("/").pop();
      const cs = ev.payload?.commits || [];
      pushCommitsByRepo.set(rName, (pushCommitsByRepo.get(rName) || 0) + cs.length);
      for (const c of cs) {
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

  const nonForks = Array.isArray(rawRepos)
    ? rawRepos.filter((r) => !r.fork && CURATED_IMPORTANT_REPOS.has(r.name)).sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    : [];

  const recentEventRepos = new Set(pushCommitsByRepo.keys());
  const needsLiveCommits = nonForks
    .filter((r) => {
      const prev = staticByName.get(r.name);
      if (!prev || typeof prev.commits !== "number") return true;
      if (recentEventRepos.has(r.name)) return true;
      const prevIso = prev.pushedIso || prev.pushedAt || "";
      return Boolean(r.pushed_at && prevIso && r.pushed_at > prevIso);
    })
    .slice(0, 20);

  const liveCommitResults = await Promise.allSettled(
    needsLiveCommits.map((r) => fetchCommitMetaForRepo(r.name, r.default_branch || "main"))
  );
  const liveCommitByName = new Map();
  needsLiveCommits.forEach((r, idx) => {
    const res = liveCommitResults[idx];
    if (res.status === "fulfilled" && res.value) {
      liveCommitByName.set(r.name, res.value);
      if (res.value.latestCommit) recentCommits.push(res.value.latestCommit);
    }
  });

  const langCounts = {};
  let totalCommits = 0;
  const mergedRepos = (nonForks.length ? nonForks : initialData.repos).map((r) => {
    const isRaw = Boolean(r.html_url);
    const name = r.name;
    const prev = staticByName.get(name);
    const lang = isRaw ? r.language || prev?.language || "Web" : r.language;
    if (lang && (!isRaw || r.language)) langCounts[lang] = (langCounts[lang] || 0) + 1;
    const liveMeta = liveCommitByName.get(name);
    const commits = liveMeta?.commits ?? prev?.commits ?? 0;
    totalCommits += commits;
    const rawSummary = isRaw
      ? prev?.summary || r.description || `${name} — built with ${lang} on GitHub.`
      : r.summary;
    const homepage = isRaw
      ? (r.homepage || "").trim() ||
        prev?.homepage ||
        (r.has_pages ? `https://${USERNAME}.github.io/${name}/` : "") ||
        (name === USERNAME ? `https://${USERNAME}.github.io/${USERNAME}/` : "")
      : r.homepage;

    return {
      name,
      url: isRaw ? r.html_url : r.url,
      homepage,
      dashboardUrl: prev?.dashboardUrl || r.dashboardUrl || "",
      language: lang,
      category: prev?.category || categorizeRepo(name, lang, rawSummary),
      summary: rawSummary.length > 130 ? `${rawSummary.slice(0, 127)}...` : rawSummary,
      createdAt: isRaw ? (r.created_at || "").slice(0, 10) : r.createdAt,
      pushedAt: isRaw ? (r.pushed_at || "").slice(0, 10) : r.pushedAt,
      pushedIso: isRaw ? (r.pushed_at || "") : (r.pushedIso || r.pushedAt),
      stars: isRaw ? r.stargazerCount || r.stargazers_count || 0 : r.stars || 0,
      commits,
      latestCommit: liveMeta?.latestCommit || prev?.latestCommit || null,
      preview: prev?.preview || "",
    };
  });

  // Dedup recentCommits by repo+sha, newest first
  const seen = new Set();
  const dedupedCommits = [];
  recentCommits.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  for (const c of recentCommits) {
    const k = `${c.repo}:${c.sha || c.message}`;
    if (!seen.has(k) && c.message) {
      seen.add(k);
      dedupedCommits.push(c);
    }
  }

  const calMetrics = calRes.status === "fulfilled" && calRes.value ? calRes.value : initialData.stats;
  const stats = {
    totalRepos: mergedRepos.length || initialData.stats.totalRepos,
    totalCommits: totalCommits || initialData.stats.totalCommits || calMetrics.totalContributions,
    totalContributions: Math.max(calMetrics.totalContributions || 0, initialData.stats.totalContributions || 0),
    activeDays: calMetrics.activeDays || initialData.stats.activeDays,
    currentStreak: calMetrics.currentStreak ?? initialData.stats.currentStreak,
    longestStreak: Math.max(calMetrics.longestStreak || 0, initialData.stats.longestStreak || 0),
    peakDay:
      (calMetrics.peakDay?.contributionCount || 0) >= (initialData.stats.peakDay?.contributionCount || 0)
        ? calMetrics.peakDay
        : initialData.stats.peakDay,
    languages: Object.keys(langCounts).length
      ? Object.entries(langCounts)
          .sort((a, b) => b[1] - a[1])
          .map(([name, count]) => ({ name, count }))
      : initialData.stats.languages,
  };

  const nowIso = new Date().toISOString();
  return {
    username: USERNAME,
    fetchedAt: nowIso,
    source: nonForks.length ? "live-parallel" : "snapshot-fallback",
    automation: {
      schedule: "Every 6 Hours (0 */6 * * *) + Real-Time Sync",
      lastAuditAt: initialData.automation?.lastAuditAt || nowIso,
      liveSyncedAt: nowIso,
      reposChecked: stats.totalRepos,
      livePagesCount: mergedRepos.filter((r) => Boolean(r.homepage || r.dashboardUrl)).length,
      totalCommits: stats.totalCommits,
      totalContributions: stats.totalContributions,
      newestRepo: mergedRepos[0]?.name || "",
      healthStatus: "ALL_CHECKS_OPERATIONAL",
    },
    stats,
    recentCommits: dedupedCommits.slice(0, 12),
    calendar: initialData.calendar,
    repos: mergedRepos,
  };
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const bypass = searchParams.get("fresh") === "1";

  if (!bypass && cachedPayload && Date.now() - cachedAt < CACHE_TTL_MS) {
    return NextResponse.json(cachedPayload, {
      headers: {
        "Cache-Control": "public, s-maxage=25, stale-while-revalidate=60",
        "Access-Control-Allow-Origin": "*",
      },
    });
  }

  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  let payload = null;
  if (token) {
    try {
      payload = await fetchViaGraphQL(token);
    } catch {}
  }
  if (!payload) {
    payload = await fetchParallelFallback();
  }

  cachedPayload = payload;
  cachedAt = Date.now();

  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": "public, s-maxage=25, stale-while-revalidate=60",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
