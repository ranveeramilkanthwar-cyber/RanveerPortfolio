import html
import json
import os
import subprocess
import urllib.request
from pathlib import Path

USERNAME = os.environ.get("GITHUB_ACTOR", "ranveeramilkanthwar-cyber")
ROOT = Path(__file__).resolve().parent.parent
DATA_FILE = ROOT / "src" / "data" / "portfolio-data.json"
PREVIEWS = ROOT / "public" / "previews"
DATA_FILE.parent.mkdir(parents=True, exist_ok=True)
PREVIEWS.mkdir(parents=True, exist_ok=True)

SHORT_DESCRIPTIONS = {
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
    "NewNivaran": "Multilingual AI grievance officer (Marathi, Hindi, English) with 6-agent policy enforcement & delay prediction.",
    "travel-suggest": "AI travel itinerary planner with multi-supplier route and fare optimization.",
    "sheetflow-pro": "Offline-first personal finance web & mobile app with live spreadsheet sync and analytics.",
    "CyberRun-Game": "Fall Guys-style 3D physics obstacle course browser game built with Three.js and Cannon-es.",
    "3d-battel-game": "Real-time 3D browser battle arena deployed live with Three.js WebGL action.",
    "Foody-5": "Indian food label analyzer AI checking nutrition facts and FSSAI compliance.",
}

CUSTOM_SVG_CARDS = [
    ("installow-bunny-guard", "🐰 Installow Bunny Guard", "Chrome · Windows · Android", "Daily Instagram Limit & Break Buddy", "#fdf2f8", "#fbcfe8", "#db2777"),
    ("invisible-meeting-cam", "🪄 Invisible Meeting Cam", "DirectML GPU · Virtual Cam", "Pinch-to-Vanish AI Camera Filter", "#eef2ff", "#c7d2fe", "#4f46e5"),
    ("air-mouse", "🖐️ Camera Air Mouse", "OpenVINO GPU · 120 Hz", "Two-Hand Whole-Palm Air Control", "#ecfeff", "#a5f3fc", "#0891b2"),
    ("kinetic-drop-camera-game", "🕹️ Kinetic Drop Arcade", "MediaPipe · HandLandmarker", "Webcam Pinch-Line Physics Game", "#fefce8", "#fde68a", "#d97706"),
    ("smart-night-light-iiot", "🌙 Smart Night Light IIoT", "Arduino Uno · PIR + LDR", "Auto Motion & Ambient Light Node", "#f0fdf4", "#bbf7d0", "#059669"),
    ("passkeys", "🔐 USB Hardware Passkeys", "Offline AI · Vault App", "Fast 4-Digit Hardware Key Auth", "#f5f3ff", "#ddd6fe", "#7c3aed"),
    ("cyber-hub-iot-person-tracker", "📡 Cyber-Hub IoT Tracker", "Offline AI · Pan Servo", "Person Tracking & Telemetry HUD", "#eff6ff", "#bfdbfe", "#2563eb"),
    ("india-km-guess-game", "🗺️ India KM Guess Game", "TypeScript · Cartography", "Interactive Distance Atlas Quiz", "#fff1f2", "#fecdd3", "#e11d48"),
    ("NewNivaran", "🤖 NewNivaran AI Agents", "6 Agents · Marathi/Hindi/EN", "Multilingual Civic Grievance AI", "#ecfdf5", "#a7f3d0", "#047857"),
    ("sheetflow-pro", "📊 SheetFlow Pro", "PWA · Offline-First", "Personal Finance & Sheet Sync", "#f0f9ff", "#bae6fd", "#0284c7"),
    ("CyberRun-Game", "🏃 CyberRun 3D", "Three.js · Cannon Physics", "3D Obstacle Course Browser Game", "#fdf4ff", "#f5d0fe", "#a21caf"),
    ("3d-battel-game", "⚔️ 3D Battel Arena", "Three.js · Live WebGL", "Real-Time 3D Browser Combat", "#fff7ed", "#fed7aa", "#ea580c"),
]


def write_preview_svgs() -> None:
    for slug, title, pill, subtitle, bg1, bg2, accent in CUSTOM_SVG_CARDS:
        svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" width="640" height="360" fill="none">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="640" y2="360" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="{bg1}"/>
      <stop offset="100%" stop-color="{bg2}"/>
    </linearGradient>
    <filter id="clay" x="-10%" y="-10%" width="120%" height="130%">
      <feDropShadow dx="0" dy="14" stdDeviation="16" flood-color="{accent}" flood-opacity="0.18"/>
    </filter>
  </defs>
  <rect width="640" height="360" rx="24" fill="url(#bg)"/>
  <circle cx="560" cy="64" r="76" fill="#ffffff" fill-opacity="0.45"/>
  <circle cx="78" cy="306" r="88" fill="#ffffff" fill-opacity="0.38"/>
  <g filter="url(#clay)">
    <rect x="34" y="34" width="572" height="292" rx="24" fill="#ffffff" fill-opacity="0.82" stroke="#ffffff" stroke-width="2.5"/>
  </g>
  <rect x="62" y="64" width="248" height="30" rx="15" fill="{bg2}" fill-opacity="0.72" stroke="#ffffff" stroke-width="1.5"/>
  <text x="186" y="83" fill="{accent}" font-family="Segoe UI, system-ui, sans-serif" font-size="12.5" font-weight="800" text-anchor="middle">{html.escape(pill)}</text>
  <text x="62" y="154" fill="#0f172a" font-family="Segoe UI, system-ui, sans-serif" font-size="31" font-weight="900">{html.escape(title)}</text>
  <text x="62" y="190" fill="#475569" font-family="Segoe UI, system-ui, sans-serif" font-size="16" font-weight="600">{html.escape(subtitle)}</text>
  <rect x="62" y="232" width="160" height="58" rx="16" fill="{bg1}" stroke="#ffffff" stroke-width="2"/>
  <text x="80" y="255" fill="{accent}" font-family="Segoe UI, system-ui, sans-serif" font-size="11" font-weight="800">REPOSITORY</text>
  <text x="80" y="275" fill="#0f172a" font-family="Segoe UI, system-ui, sans-serif" font-size="13" font-weight="700">{html.escape(slug[:18])}</text>
  <rect x="238" y="232" width="160" height="58" rx="16" fill="{bg1}" stroke="#ffffff" stroke-width="2"/>
  <text x="256" y="255" fill="{accent}" font-family="Segoe UI, system-ui, sans-serif" font-size="11" font-weight="800">STATUS</text>
  <text x="256" y="275" fill="#0f172a" font-family="Segoe UI, system-ui, sans-serif" font-size="13" font-weight="700">Live on GitHub</text>
  <rect x="414" y="232" width="160" height="58" rx="16" fill="{accent}" stroke="#ffffff" stroke-width="2"/>
  <text x="494" y="266" fill="#ffffff" font-family="Segoe UI, system-ui, sans-serif" font-size="13.5" font-weight="800" text-anchor="middle">Inspect Build ↗</text>
</svg>
"""
        (PREVIEWS / f"{slug}.svg").write_text(svg, encoding="utf-8")


def categorize(name: str, lang: str, desc: str) -> str:
    text = f"{name} {lang} {desc}".lower()
    if any(k in text for k in ("arduino", "iot", "iiot", "traffic", "night-light", "passkey", "tracker", "c++")):
        return "Hardware & IoT"
    if any(k in text for k in ("3d", "game", "battel", "cyberrun", "kinetic", "three", "puzzle", "guess", "atlas")):
        return "3D & Games"
    if any(k in text for k in ("ai", "cam", "mouse", "nivaran", "foody", "assistant", "vision", "python")):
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


def main() -> None:
    write_preview_svgs()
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
          }
        }
        contributionsCollection {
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
    user = github_graphql(query, {"login": USERNAME})["data"]["user"]
    cal = user["contributionsCollection"]["contributionCalendar"]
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

    preview_map = {
        "arduino-traffic-light": "/previews/traffic-light-dashboard.png",
        "ranveeramilkanthwar-cyber": "/previews/brick-breaker-arcade.png",
    }
    for slug, *_ in CUSTOM_SVG_CARDS:
        preview_map[slug] = f"/previews/{slug}.svg"

    lang_counts: dict[str, int] = {}
    repos_out = []
    for r in user["repositories"]["nodes"]:
        if r.get("isFork"):
            continue
        name = r["name"]
        lang = r["primaryLanguage"]["name"] if r.get("primaryLanguage") else "Web"
        if r.get("primaryLanguage"):
            lang_counts[lang] = lang_counts.get(lang, 0) + 1
        raw_desc = (r.get("description") or "").strip()
        short_desc = SHORT_DESCRIPTIONS.get(name) or raw_desc or f"{name} — built with {lang} and hosted openly on GitHub."
        if len(short_desc) > 130:
            short_desc = short_desc[:127].rstrip() + "..."
        repos_out.append({
            "name": name,
            "url": r["url"],
            "homepage": r.get("homepageUrl") or ("https://ranveeramilkanthwar-cyber.github.io/ranveeramilkanthwar-cyber/" if name == USERNAME else ""),
            "language": lang,
            "category": categorize(name, lang, short_desc),
            "summary": short_desc,
            "createdAt": r["createdAt"][:10],
            "pushedAt": r["pushedAt"][:10],
            "stars": r.get("stargazerCount", 0),
            "preview": preview_map.get(name, ""),
        })

    payload = {
        "username": USERNAME,
        "stats": {
            "totalRepos": user["repositories"]["totalCount"],
            "totalContributions": cal["totalContributions"],
            "activeDays": sum(1 for d in days if d["contributionCount"] > 0),
            "currentStreak": curr_streak,
            "longestStreak": longest,
            "peakDay": best,
            "languages": [{"name": k, "count": v} for k, v in sorted(lang_counts.items(), key=lambda x: x[1], reverse=True)],
        },
        "calendar": cal,
        "repos": repos_out,
    }
    DATA_FILE.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    print(f"Synced portfolio-data.json: {len(repos_out)} repos, {cal['totalContributions']} contributions.")


if __name__ == "__main__":
    main()
