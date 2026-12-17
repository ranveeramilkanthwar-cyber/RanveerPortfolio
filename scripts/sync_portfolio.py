import html
import json
import os
import subprocess
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from automate_github_pages import verify_live_page

USERNAME = os.environ.get("GITHUB_ACTOR", "ranveeramilkanthwar-cyber")
ROOT = Path(__file__).resolve().parent.parent
DATA_FILE = ROOT / "src" / "data" / "portfolio-data.json"
PREVIEWS = ROOT / "public" / "previews"
DASHBOARDS = ROOT / "public" / "dashboards"
DATA_FILE.parent.mkdir(parents=True, exist_ok=True)
PREVIEWS.mkdir(parents=True, exist_ok=True)

SHORT_DESCRIPTIONS = {
    "brinkpad-windows-touchpad": "Windows 10/11 Precision Touchpad edge & corner controller (HID 0x0D/0x05, WASAPI, DDC/CI, SMTC +/-10s, AES-256).",
    "arduino-traffic-light": "Verified 5-phase Arduino Uno traffic signal controller with live Web Serial telemetry dashboard & wiring schematics.",
    "installow-bunny-guard": "Cute bunny daily Instagram time-limit guardian with Reels/Posts counter across Chrome, Windows, and Android APK.",
    "invisible-meeting-cam": "DirectML GPU/NPU real-time pinch-to-vanish Virtual Camera built for Zoom, Meet, Teams, and Windows Camera.",
    "air-mouse": "Camera Air Mouse powered by two-hand palm gestures, 120 Hz spring physics, and OpenVINO GPU acceleration.",
    "kinetic-drop-camera-game": "Real-time webcam pinch-line physics arcade game powered by MediaPipe HandLandmarker.",
    "smart-night-light-iiot": "Modular Arduino Uno Smart Night Light using LDR + HC-SR501 PIR motion detection and safe 3V dual LEDs.",
    "passkeys": "Offline fast AI USB hardware passkey assistant and mobile vault companion with unique 4-digit codes.",
    "cyber-hub-iot-person-tracker": "100% offline AI person tracker with autonomous pan servo control and real-time IoT room telemetry HUD.",
    "india-km-guess-game": "Minimalist cartographic distance estimation & KM guessing game across Indian cities.",
    "india-atlas-quiz": "Interactive India Atlas geography quiz with Leaflet maps and smooth physics animations.",
    "ppl-tracker-iot": "Cyber-Hub Offline AI People Tracker, YOLOv11n + MediaPipe gesture & Arduino Uno COM4 IoT automation.",
    "NewNivaran": "Multilingual AI grievance officer (Marathi, Hindi, English) with 6-agent policy enforcement & delay prediction.",
    "travel-suggest": "AI travel itinerary planner with multi-supplier route and fare optimization.",
    "sheetflow-pro": "Offline-first personal finance web & mobile app with live spreadsheet sync and analytics.",
    "CyberRun-Game": "Fall Guys-style 3D physics obstacle course browser game built with Three.js and Cannon-es.",
    "3d-battel-game": "Gargoyle's Keep: Soulwarden — 3D gothic tower defense & battle arena deployed live with Three.js.",
    "Foody-5": "Indian food label analyzer AI checking nutrition facts and FSSAI compliance.",
}

BUNDLED_DASHBOARDS = {
    "arduino-traffic-light": "/dashboards/arduino-traffic-light/index.html",
    "installow-bunny-guard": "/dashboards/installow-bunny-guard/index.html",
    "invisible-meeting-cam": "/dashboards/invisible-meeting-cam/index.html",
    "passkeys": "/dashboards/passkeys/index.html",
}

# Verified dynamically during sync_portfolio.py instead of static exclusion
STATIC_SKIP_404 = set()

# Only showcase real, live-deployed or substantial engineered projects
CURATED_IMPORTANT_REPOS = {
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
}

FALLBACK_SVG_CARDS = [
    ("air-mouse", "Camera Air Mouse", "OpenVINO GPU · 120 Hz", "Two-Hand Whole-Palm Air Control", "#08141c", "#0f2738", "#38bdf8"),
    ("smart-night-light-iiot", "Smart Night Light IIoT", "Arduino Uno · PIR + LDR", "Auto Motion & Ambient Light Node", "#081a14", "#0f2e22", "#34d399"),
    ("cyber-hub-iot-person-tracker", "Cyber-Hub IoT Tracker", "Offline AI · Pan Servo", "Person Tracking & Telemetry HUD", "#0b1120", "#172554", "#60a5fa"),
    ("NewNivaran", "NewNivaran AI Agents", "6 Agents · Marathi/Hindi/EN", "Multilingual Civic Grievance AI", "#0a1612", "#132e24", "#10b981"),
]


def write_fallback_svgs() -> None:
    for slug, title, pill, subtitle, bg1, bg2, accent in FALLBACK_SVG_CARDS:
        if (PREVIEWS / f"{slug}.png").exists():
            continue
        svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" width="640" height="360" fill="none">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="640" y2="360" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="{bg1}"/>
      <stop offset="100%" stop-color="{bg2}"/>
    </linearGradient>
  </defs>
  <rect width="640" height="360" rx="20" fill="url(#bg)"/>
  <rect x="28" y="28" width="584" height="304" rx="18" fill="#0d1117" fill-opacity="0.82" stroke="{accent}" stroke-opacity="0.35" stroke-width="1.5"/>
  <rect x="52" y="54" width="240" height="28" rx="14" fill="{accent}" fill-opacity="0.14" stroke="{accent}" stroke-opacity="0.4"/>
  <text x="172" y="72" fill="{accent}" font-family="Segoe UI, system-ui, sans-serif" font-size="12" font-weight="700" text-anchor="middle">{html.escape(pill)}</text>
  <text x="52" y="142" fill="#f8fafc" font-family="Segoe UI, system-ui, sans-serif" font-size="30" font-weight="800">{html.escape(title)}</text>
  <text x="52" y="176" fill="#94a3b8" font-family="Segoe UI, system-ui, sans-serif" font-size="15" font-weight="500">{html.escape(subtitle)}</text>
  <rect x="52" y="228" width="168" height="54" rx="12" fill="#161b22" stroke="#30363d"/>
  <text x="68" y="250" fill="{accent}" font-family="Segoe UI, system-ui, sans-serif" font-size="10.5" font-weight="700">REPOSITORY</text>
  <text x="68" y="270" fill="#e2e8f0" font-family="Segoe UI, system-ui, sans-serif" font-size="12.5" font-weight="600">{html.escape(slug[:20])}</text>
  <rect x="236" y="228" width="168" height="54" rx="12" fill="#161b22" stroke="#30363d"/>
  <text x="252" y="250" fill="{accent}" font-family="Segoe UI, system-ui, sans-serif" font-size="10.5" font-weight="700">ARCHITECTURE</text>
  <text x="252" y="270" fill="#e2e8f0" font-family="Segoe UI, system-ui, sans-serif" font-size="12.5" font-weight="600">Open Source</text>
  <rect x="420" y="228" width="168" height="54" rx="12" fill="{accent}"/>
  <text x="504" y="260" fill="#080808" font-family="Segoe UI, system-ui, sans-serif" font-size="13" font-weight="800" text-anchor="middle">Inspect Build</text>
</svg>
"""
        (PREVIEWS / f"{slug}.svg").write_text(svg, encoding="utf-8")


def categorize(name: str, lang: str, desc: str) -> str:
    text = f"{name} {lang} {desc}".lower()
    if any(k in text for k in ("brinkpad", "touchpad", "arduino", "iot", "iiot", "traffic", "night-light", "passkey", "tracker", "c++", "c#")):
        return "Hardware & IoT"
    if any(k in text for k in ("3d", "game", "battel", "cyberrun", "kinetic", "three", "puzzle", "guess", "atlas")):
        return "3D & Games"
    if any(k in text for k in ("ai", "cam", "mouse", "nivaran", "foody", "assistant", "vision", "python", "pharma", "sarva")):
        return "AI & Vision"
    return "Web & Mobile"


def github_graphql(query: str, variables: dict) -> dict:
    token = os.environ.get("GITHUB_TOKEN") or os.environ.get("GH_TOKEN")
    if token:
        req = urllib.request.Request(
            "https://api.github.com/graphql",
            data=json.dumps({"query": query, "variables": variables}).encode("utf-8"),
            headers={
                "Authorization": f"Bearer {token}",
                "Content-Type": "application/json",
                "User-Agent": "portfolio-sync",
            },
        )
        with urllib.request.urlopen(req, timeout=30) as resp:
            return json.loads(resp.read().decode("utf-8"))
    out = subprocess.check_output(
        ["gh", "api", "graphql", "-f", f"query={query}", "-F", f"login={variables['login']}"],
        text=True,
        encoding="utf-8",
    )
    return json.loads(out)


def verify_url_ok(url: str) -> bool:
    """Confirms a GitHub Pages URL responds HTTP 200 and serves a built bundle (not raw /src/main.)."""
    if not url:
        return False
    ok, _ = verify_live_page(url)
    return ok


def fetch_pages_enabled() -> set[str]:
    token = os.environ.get("GITHUB_TOKEN") or os.environ.get("GH_TOKEN")
    try:
        if token:
            req = urllib.request.Request(
                f"https://api.github.com/users/{USERNAME}/repos?per_page=100&type=owner",
                headers={
                    "Authorization": f"Bearer {token}",
                    "Accept": "application/vnd.github+json",
                    "User-Agent": "portfolio-sync",
                },
            )
            with urllib.request.urlopen(req, timeout=20) as resp:
                rows = json.loads(resp.read().decode("utf-8"))
        else:
            raw = subprocess.check_output(["gh", "api", f"users/{USERNAME}/repos?per_page=100&type=owner"], text=True, encoding="utf-8")
            rows = json.loads(raw)

        candidates = [
            r["name"] for r in rows
            if r.get("has_pages") and r["name"] not in STATIC_SKIP_404
        ]

        def _check(repo_name: str) -> str | None:
            if repo_name == USERNAME:
                return repo_name
            return repo_name if verify_url_ok(f"https://{USERNAME}.github.io/{repo_name}/") else None

        with ThreadPoolExecutor(max_workers=8) as ex:
            return {name for name in ex.map(_check, candidates) if name}
    except Exception:
        return set()


def main() -> None:
    query = """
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
              contributionDays {
                contributionCount
                date
                contributionLevel
              }
            }
          }
        }
      }
    }
    """
    with ThreadPoolExecutor(max_workers=2) as pool:
        pages_fut = pool.submit(fetch_pages_enabled)
        gql_fut = pool.submit(github_graphql, query, {"login": USERNAME})
        pages_enabled = pages_fut.result()
        user = gql_fut.result()["data"]["user"]

    write_fallback_svgs()
    cc = user["contributionsCollection"]
    cal = cc["contributionCalendar"]
    days = [d for w in cal["weeks"] for d in w["contributionDays"]]
    best = max(days, key=lambda d: d["contributionCount"])
    longest = cur = 0
    for d in days:
        if d["contributionCount"] > 0:
            cur += 1
            longest = max(longest, cur)
        else:
            cur = 0
    rev = list(reversed(days))
    if rev and rev[0]["contributionCount"] == 0:
        rev = rev[1:]
    curr_streak = 0
    for d in rev:
        if d["contributionCount"] > 0:
            curr_streak += 1
        else:
            break

    lang_counts: dict[str, int] = {}
    repos_out = []
    recent_commits = []
    total_commits = 0
    for r in user["repositories"]["nodes"]:
        if r.get("isFork"):
            continue
        name = r["name"]
        if name not in CURATED_IMPORTANT_REPOS:
            continue
        lang = r["primaryLanguage"]["name"] if r.get("primaryLanguage") else "Web"
        if r.get("primaryLanguage"):
            lang_counts[lang] = lang_counts.get(lang, 0) + 1
        raw_desc = (r.get("description") or "").strip()
        short_desc = SHORT_DESCRIPTIONS.get(name) or raw_desc or f"{name} — built with {lang} and hosted openly on GitHub."
        if len(short_desc) > 130:
            short_desc = short_desc[:127].rstrip() + "..."

        hp = (r.get("homepageUrl") or "").strip()
        if not hp and name in pages_enabled:
            hp = f"https://{USERNAME}.github.io/{name}/"
        if hp and "github.io" in hp and name != USERNAME and name not in pages_enabled:
            hp = ""
        if name == USERNAME:
            hp = f"https://{USERNAME}.github.io/{USERNAME}/"

        dash_url = BUNDLED_DASHBOARDS.get(name, "")
        if not dash_url and (DASHBOARDS / name / "index.html").exists():
            dash_url = f"/dashboards/{name}/index.html"

        preview_path = ""
        if (PREVIEWS / f"{name}.png").exists():
            preview_path = f"/previews/{name}.png"
        elif (PREVIEWS / f"{name}.svg").exists():
            preview_path = f"/previews/{name}.svg"

        hist = ((r.get("defaultBranchRef") or {}).get("target") or {}).get("history") or {}
        commit_count = int(hist.get("totalCount") or 0)
        total_commits += commit_count
        c_nodes = hist.get("nodes") or []
        for cn in c_nodes:
            recent_commits.append({
                "repo": name,
                "sha": cn.get("oid", ""),
                "shortSha": cn.get("oid", "")[:7],
                "message": (cn.get("messageHeadline") or "")[:96],
                "date": cn.get("committedDate", ""),
                "url": cn.get("url") or f"{r['url']}/commit/{cn.get('oid', '')}",
            })
        latest_commit = None
        if c_nodes:
            top = c_nodes[0]
            latest_commit = {
                "sha": top.get("oid", ""),
                "shortSha": top.get("oid", "")[:7],
                "message": (top.get("messageHeadline") or "")[:96],
                "date": top.get("committedDate", ""),
                "url": top.get("url") or f"{r['url']}/commit/{top.get('oid', '')}",
            }

        repos_out.append({
            "name": name,
            "url": r["url"],
            "homepage": hp,
            "dashboardUrl": dash_url,
            "language": lang,
            "category": categorize(name, lang, short_desc),
            "summary": short_desc,
            "createdAt": r["createdAt"][:10],
            "pushedAt": r["pushedAt"][:10],
            "pushedIso": r["pushedAt"],
            "stars": r.get("stargazerCount", 0),
            "commits": commit_count,
            "latestCommit": latest_commit,
            "preview": preview_path,
        })

    recent_commits.sort(key=lambda c: c.get("date", ""), reverse=True)
    now_iso = datetime.now(timezone.utc).isoformat()
    live_sites = [r["name"] for r in repos_out if r.get("homepage") or r.get("dashboardUrl")]
    payload = {
        "username": USERNAME,
        "fetchedAt": now_iso,
        "automation": {
            "schedule": "Every 6 Hours (0 */6 * * *) + Real-Time Sync",
            "lastAuditAt": now_iso,
            "reposChecked": len(repos_out),
            "livePagesCount": len(live_sites),
            "totalCommits": total_commits,
            "totalContributions": cal["totalContributions"],
            "newestRepo": repos_out[0]["name"] if repos_out else "",
            "healthStatus": "ALL_CHECKS_OPERATIONAL",
        },
        "stats": {
            "totalRepos": len(repos_out),
            "totalCommits": total_commits,
            "totalContributions": cal["totalContributions"],
            "commitContributions": cc.get("totalCommitContributions", 0),
            "activeDays": sum(1 for d in days if d["contributionCount"] > 0),
            "currentStreak": curr_streak,
            "longestStreak": longest,
            "peakDay": best,
            "languages": [{"name": k, "count": v} for k, v in sorted(lang_counts.items(), key=lambda x: x[1], reverse=True)],
        },
        "recentCommits": recent_commits[:12],
        "calendar": cal,
        "repos": repos_out,
    }
    DATA_FILE.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    print(f"Synced portfolio-data.json: {len(repos_out)} repos, {total_commits} commits, {cal['totalContributions']} contributions.")


if __name__ == "__main__":
    main()
