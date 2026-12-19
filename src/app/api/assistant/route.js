import { NextResponse } from "next/server";
import model from "@/data/knowledge_model.json";

async function translateText(text, target, source = "auto") {
  if (!text || target === source) return text;
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(
      source
    )}&tl=${encodeURIComponent(target)}&dt=t&q=${encodeURIComponent(text)}`;
    const res = await fetch(url, {
      cache: "no-store",
      headers: { "User-Agent": "Mozilla/5.0" },
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data?.[0])) {
        const joined = data[0].map((p) => p[0]).join("");
        if (joined) return joined;
      }
    }
  } catch {}
  try {
    const srcPair = source === "auto" ? "autodetect" : source;
    const mmUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(srcPair)}|${encodeURIComponent(target)}`;
    const mmRes = await fetch(mmUrl, { cache: "no-store" });
    if (mmRes.ok) {
      const mmData = await mmRes.json();
      const translated = mmData?.responseData?.translatedText;
      if (translated) return translated;
    }
  } catch {}
  return text;
}

const STOPWORDS = new Set(["the", "and", "for", "with", "from", "that", "this", "what", "who", "won", "how", "can", "are", "you", "his", "her", "new", "try", "app", "web", "pro"]);

function hasWord(text, word) {
  if (!word || word.length < 3 || STOPWORDS.has(word)) return false;
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`\\b${escaped}\\b`, "i").test(text);
}

function matchQuery(qEn, reposList, liveStats = null) {
  const q = qEn.toLowerCase().trim();
  const o = model.owner;
  const st = liveStats || model.stats;
  const repos = reposList?.length ? reposList : model.repos;

  if (/^(hi+|hello+|hey+|namaste|namaskar|hola|bonjour|ciao|konnichiwa|annyeong|salam|yo+|sup)\b/.test(q)) {
    return { type: "greeting", mood: "wave", label: "👋 Waving Hello!" };
  }
  if (/(how are you|how r u|kaise ho|kasa ahes|whats up|what's up|how do you do)/.test(q)) {
    return {
      type: "answer",
      mood: "happy",
      label: "😊 Doing Lovely!",
      text: `I'm doing great! Ready to give specific answers about ${o.name} and his ${repos.length} GitHub repositories.`,
    };
  }
  if (/(thank|thanks|thx|shukriya|dhanyavad|arigato|gracias)/.test(q)) {
    return {
      type: "answer",
      mood: "happy",
      label: "💖 You're Welcome!",
      text: "You're welcome! Happy to help with anything about Ranveer or his projects.",
    };
  }
  if (/(bye|goodbye|see ya|cya)/.test(q)) {
    return {
      type: "answer",
      mood: "wave",
      label: "👋 Bye Bye!",
      text: "Goodbye! Have a lovely day.",
    };
  }

  if (/(newest|latest|recent|new repo|last project|just built)/.test(q)) {
    const top = repos[0];
    return {
      type: "answer",
      mood: "happy",
      label: "🚀 Latest Repo",
      text: `Ranveer's newest repository is ${top.name} (${top.createdAt}, ${top.language}). ${top.highlights || top.summary}`,
      repoName: top.name,
    };
  }

  let bestRepo = null;
  let bestScore = 0;
  for (const r of repos) {
    let score = 0;
    const rName = r.name.toLowerCase();
    if (q.includes(rName) && rName.length >= 4) score += 12;
    for (const part of rName.split(/[-_.]/)) {
      if (hasWord(q, part)) score += 3;
    }
    for (const kw of r.keywords || []) {
      if (hasWord(q, kw)) score += 2;
    }
    if (score > bestScore) {
      bestScore = score;
      bestRepo = r;
    }
  }

  if (bestRepo && bestScore >= 5) {
    return {
      type: "answer",
      mood: "talk",
      label: `📦 ${bestRepo.name}`,
      text: `${bestRepo.name} (${bestRepo.language}, ${bestRepo.createdAt}): ${bestRepo.highlights || bestRepo.summary}`,
      repoName: bestRepo.name,
    };
  }

  if (/(security|system|brinkpad|touchpad|desktop|windows|passkey|vault|encrypt)/.test(q)) {
    const sys = repos.filter((r) => /brinkpad|passkey|craftclue|meeting-cam|mouse/i.test(`${r.name} ${r.highlights || r.summary}`));
    return {
      type: "answer",
      mood: "talk",
      label: "🛡️ Systems & Security",
      text: `Ranveer engineers systems and security software including ${sys.slice(0, 4).map((r) => r.name).join(", ")}.`,
    };
  }
  if (/(game|3d|three\.js|arcade|brick)/.test(q)) {
    const gm = repos.filter((r) => /3d|game|battel|cyberrun|kinetic|guess|brick/i.test(`${r.name} ${r.highlights || r.summary}`));
    return {
      type: "answer",
      mood: "happy",
      label: "🕹️ 3D & Arcade Games",
      text: `Ranveer builds 3D and arcade games like ${gm.slice(0, 4).map((r) => r.name).join(", ")}.`,
    };
  }
  if (/(ai|ml|vision|opencv|openvino|directml|camera|agent)/.test(q)) {
    const ai = repos.filter((r) => /ai|cam|mouse|nivaran|foody|tracker|bunny/i.test(`${r.name} ${r.highlights || r.summary}`));
    return {
      type: "answer",
      mood: "talk",
      label: "🤖 AI & Vision",
      text: `Ranveer's AI & computer-vision projects include ${ai.slice(0, 4).map((r) => r.name).join(", ")}.`,
    };
  }
  if (/(resume|cv|education|student|college|degree|study|btech|b\.tech|internship|hire)/.test(q)) {
    return {
      type: "answer",
      mood: "happy",
      label: "🎓 IT Student Resume",
      text: `${o.name} is an Information Technology (B.Tech / B.E. IT) student from India with ${st.totalRepos || repos.length} public repositories and ${st.totalCommits || st.totalContributions} commits across AI vision, Three.js 3D games, Next.js/React, and Windows/security systems. View or print his live resume at /resume.`,
    };
  }
  if (/(ranv[ei]+r|रणवीर|रणबीर|रनवीर|प्रोजेक्ट|प्रकल्प|कौशल्य|who is|about you|who are you|skills|tech|stack|contact|email|portfolio|india|streak|contribution|repo|project|work)/.test(q)) {
    if (/(contact|email|hire|reach)/.test(q)) {
      return {
        type: "answer",
        mood: "happy",
        label: "✉️ Contact Info",
        text: `You can reach ${o.name} at ${o.email}, explore his GitHub (${o.username}), or browse this portfolio.`,
      };
    }
    if (/(skill|stack|tech|language|code)/.test(q)) {
      return {
        type: "answer",
        mood: "talk",
        label: "⚡ Tech Stack",
        text: `${o.name} builds with ${o.skills.slice(0, 10).join(", ")}.`,
      };
    }
    if (/(streak|contribution|commit|stats|how many repo)/.test(q)) {
      const commitsText = st.totalCommits ? `, ${st.totalCommits} commits across repositories,` : "";
      return {
        type: "answer",
        mood: "happy",
        label: "📊 Live Stats",
        text: `${o.name} has ${st.totalRepos || repos.length} public repositories${commitsText} and ${st.totalContributions} contributions across ${st.activeDays} active days (longest streak: ${st.longestStreak} days, peak day: ${st.peakDay.contributionCount} on ${st.peakDay.date}).`,
      };
    }
    return {
      type: "answer",
      mood: "happy",
      label: "✨ About Ranveer",
      text: `${o.bio} He currently has ${st.totalRepos || repos.length} public repositories, ${st.totalCommits || st.totalContributions} commits, and ${st.totalContributions} GitHub contributions.`,
    };
  }

  return { type: "refusal", mood: "refuse", label: "🙅 Only Ranveer Info!" };
}

export async function POST(request) {
  try {
    const { message, lang = "en", liveRepos = [], liveStats = null } = await request.json();
    const langObj = model.languages.find((l) => l.code === lang) || model.languages[0];
    const q = (message || "").trim();
    if (!q) {
      return NextResponse.json({ reply: langObj.greeting, mood: "wave", label: "👋 Hello!" });
    }

    const qEn = langObj.code !== "en" || /[^\x00-\x7F]/.test(q) ? await translateText(q, "en", "auto") : q;
    const res = matchQuery(qEn, liveRepos, liveStats);

    if (res.type === "greeting") {
      return NextResponse.json({ reply: langObj.greeting, mood: res.mood, label: res.label });
    }
    if (res.type === "refusal") {
      return NextResponse.json({ reply: langObj.refusal, mood: res.mood, label: res.label });
    }

    const reply = langObj.code === "en" ? res.text : await translateText(res.text, langObj.code, "en");
    return NextResponse.json({ reply, mood: res.mood, label: res.label, repoName: res.repoName || null });
  } catch {
    return NextResponse.json(
      { reply: model.languages[0].greeting, mood: "wave", label: "✨ Ready" },
      { status: 200 }
    );
  }
}
