"use client";
import { useEffect, useRef, useState } from "react";
import model from "@/data/knowledge_model.json";

const FEMALE_VOICE_HINTS =
  /female|woman|girl|zira|heera|neerja|swara|aria|jenny|sonia|samantha|victoria|karen|moira|tessa|kalpana|lekha|kyoko|haruka|yuna|xiaoxiao|huihui|alice|amelie|katja|monica|paulina|elsa|laura|helena|sabina|hedda|luciana|milena|yelena|lada|daria/i;
const MALE_VOICE_BLOCK = /\bmale\b|david|mark|george|ravi|hemant|prabhat|madhur|daniel|alex|fred|diego|jorge|thomas|hans|pavel/i;

function pickCuteGirlVoice(bcp47) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  const prefix = (bcp47 || "en-IN").split("-")[0].toLowerCase();
  const sameLang = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith(prefix));
  const femaleSame = sameLang.find((v) => FEMALE_VOICE_HINTS.test(v.name) && !MALE_VOICE_BLOCK.test(v.name));
  if (femaleSame) return femaleSame;
  if (sameLang.length) {
    return sameLang.find((v) => !MALE_VOICE_BLOCK.test(v.name)) || sameLang[0];
  }
  return voices.find((v) => FEMALE_VOICE_HINTS.test(v.name)) || null;
}

export default function BunnyAssistant({ liveRepos = [], liveStats = null, onOpenRepoPreview, autoFocus = false }) {
  const [langCode, setLangCode] = useState("en");
  const [voiceOn, setVoiceOn] = useState(true);
  const [mood, setMood] = useState("wave");
  const [moodLabel, setMoodLabel] = useState("Ready");
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState([
    { sender: "bot", text: model.languages[0].greeting, repoName: null },
  ]);
  const logRef = useRef(null);
  const inputRef = useRef(null);

  const langObj = model.languages.find((l) => l.code === langCode) || model.languages[0];

  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.getVoices();
    }
  }, []);

  useEffect(() => {
    if (autoFocus && inputRef.current) inputRef.current.focus();
  }, [autoFocus]);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [messages]);

  function speak(text, bcp47) {
    if (!voiceOn || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      const targetLang = bcp47 || "en-IN";
      utter.lang = targetLang;
      const chosen = pickCuteGirlVoice(targetLang);
      if (chosen) utter.voice = chosen;
      utter.rate = 0.96;
      utter.pitch = 1.28;
      utter.onstart = () => {
        setMood("talk");
        setMoodLabel("Speaking...");
      };
      utter.onend = () => {
        setMood("idle");
        setMoodLabel("Ready");
      };
      window.speechSynthesis.speak(utter);
    } catch {}
  }

  async function sendQuery(raw) {
    const q = raw.trim();
    if (!q || busy) return;
    setMessages((m) => [...m, { sender: "user", text: q }]);
    setBusy(true);
    setMood("think");
    setMoodLabel("Thinking...");

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: q, lang: langCode, liveRepos, liveStats }),
      });
      const data = await res.json();
      setMood(data.mood || "talk");
      setMoodLabel(data.label || "Answered");
      setMessages((m) => [...m, { sender: "bot", text: data.reply, repoName: data.repoName }]);
      speak(data.reply, langObj.bcp47);
    } catch {
      setMood("idle");
      setMoodLabel("Ready");
      setMessages((m) => [...m, { sender: "bot", text: langObj.greeting }]);
    } finally {
      setBusy(false);
    }
  }

  function handleLanguageChange(nextCode) {
    setLangCode(nextCode);
    const nextLang = model.languages.find((l) => l.code === nextCode) || model.languages[0];
    setMood("wave");
    setMoodLabel(nextLang.name);
    setMessages((m) => [...m, { sender: "bot", text: nextLang.greeting }]);
    speak(nextLang.greeting, nextLang.bcp47);
  }

  function startMic() {
    const Rec = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!Rec) {
      setMessages((m) => [...m, { sender: "bot", text: "Voice input requires Chrome or Edge. Please type below." }]);
      return;
    }
    const rec = new Rec();
    rec.lang = langObj.bcp47 || "en-IN";
    setMood("think");
    setMoodLabel("Listening...");
    rec.onresult = (ev) => {
      const text = ev.results?.[0]?.[0]?.transcript || "";
      if (text) sendQuery(text);
    };
    rec.onerror = () => {
      setMood("idle");
      setMoodLabel("Ready");
    };
    rec.start();
  }

  return (
    <div id="bunny-ai" className="dev-glass p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <span className="dev-pill px-3 py-1 text-[10px] font-mono uppercase tracking-widest text-[#ff6b1a] inline-block mb-1.5">
            AI CONCIERGE · 36 LANGUAGES · FEMALE VOICE
          </span>
          <h3 className="text-xl sm:text-2xl font-black text-white">Developer Bunny Assistant</h3>
        </div>

        <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
          <select
            value={langCode}
            onChange={(e) => handleLanguageChange(e.target.value)}
            aria-label="Select chat language"
            className="dev-pill px-3 py-1.5 text-xs font-semibold text-white bg-[#12151e] outline-none max-w-[200px] sm:max-w-xs truncate"
          >
            {model.languages.map((l) => (
              <option key={l.code} value={l.code} className="bg-[#12151e] text-white">
                {l.name} ({l.native})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => {
              const next = !voiceOn;
              setVoiceOn(next);
              if (!next && typeof window !== "undefined" && "speechSynthesis" in window) {
                window.speechSynthesis.cancel();
              }
            }}
            className="dev-btn-ghost px-3 py-1.5 text-xs"
          >
            {voiceOn ? "Voice: ON" : "Voice: OFF"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        {/* Left-Center Standing Original Fluffy Bunny SVG (Installow Palette) */}
        <div className="md:col-span-4 flex flex-col items-center justify-center rounded-2xl bg-gradient-to-b from-white/[0.06] to-white/[0.02] border border-white/10 p-4">
          <svg viewBox="0 0 210 250" className="w-36 h-44 sm:w-40 sm:h-48" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="105" cy="236" rx="46" ry="10" fill="#000000" fillOpacity="0.45" />
            <g className={mood === "happy" ? "animate-bounce" : "bunny-float"}>
              <circle cx="60" cy="186" r="14" fill="#FFFAFC" stroke="#E686A9" strokeWidth="2.4" />
              <circle cx="68" cy="178" r="10" fill="#FFFAFC" stroke="#E686A9" strokeWidth="1.8" />
              <ellipse cx="85" cy="224" rx="18" ry="11" fill="#FFF3F8" stroke="#E686A9" strokeWidth="2.4" />
              <ellipse cx="125" cy="224" rx="18" ry="11" fill="#FFF3F8" stroke="#E686A9" strokeWidth="2.4" />
              <ellipse cx="85" cy="226" rx="8" ry="5" fill="#FFB4CF" />
              <ellipse cx="125" cy="226" rx="8" ry="5" fill="#FFB4CF" />
              <ellipse cx="105" cy="176" rx="40" ry="48" fill="#FFFAFC" stroke="#E686A9" strokeWidth="2.6" />
              <ellipse cx="105" cy="180" rx="25" ry="34" fill="#FFF3F8" />
              <ellipse
                cx="68"
                cy={mood === "refuse" ? 156 : 172}
                rx="12"
                ry="18"
                transform={`rotate(${mood === "refuse" ? -35 : 18} 68 172)`}
                fill="#FFFAFC"
                stroke="#E686A9"
                strokeWidth="2.4"
              />
              <ellipse
                cx="144"
                cy={mood === "wave" || mood === "talk" || mood === "happy" ? 148 : 168}
                rx="12"
                ry="19"
                className={mood === "wave" || mood === "talk" ? "bunny-wave-paw" : ""}
                fill="#FFFAFC"
                stroke="#E686A9"
                strokeWidth="2.4"
              />
              <g transform={`rotate(${mood === "think" ? -6 : mood === "refuse" ? 5 : 0} 105 115)`}>
                <ellipse cx="83" cy="52" rx="15" ry="42" transform="rotate(-10 83 52)" fill="#FFFAFC" stroke="#E686A9" strokeWidth="2.6" />
                <ellipse cx="83" cy="52" rx="8" ry="29" transform="rotate(-10 83 52)" fill="#FFB4CF" />
                <ellipse cx="127" cy="52" rx="15" ry="42" transform="rotate(10 127 52)" fill="#FFFAFC" stroke="#E686A9" strokeWidth="2.6" />
                <ellipse cx="127" cy="52" rx="8" ry="29" transform="rotate(10 127 52)" fill="#FFB4CF" />
                <ellipse cx="105" cy="112" rx="46" ry="38" fill="#FFFAFC" stroke="#E686A9" strokeWidth="2.6" />
                <ellipse cx="78" cy="122" rx="9" ry="6" fill="#FF8FB8" fillOpacity="0.72" />
                <ellipse cx="132" cy="122" rx="9" ry="6" fill="#FF8FB8" fillOpacity="0.72" />
                <ellipse cx="89" cy="109" rx="6" ry={mood === "think" ? 3.5 : 7.5} fill="#38212E" />
                <circle cx="87" cy="106" r="2.2" fill="#ffffff" />
                <ellipse cx="121" cy="109" rx="6" ry={mood === "happy" ? 5 : 7.5} fill="#38212E" />
                <circle cx="119" cy="106" r="2.2" fill="#ffffff" />
                <ellipse cx="105" cy="118" rx="5.5" ry="4" fill="#FF6397" />
                {mood === "talk" ? (
                  <ellipse cx="105" cy="127" rx="5.5" ry="4.5" fill="#FF6397" stroke="#38212E" strokeWidth="1.8" />
                ) : mood === "refuse" ? (
                  <path d="M97 128 Q105 123 113 128" stroke="#38212E" strokeWidth="2.2" strokeLinecap="round" fill="none" />
                ) : (
                  <path d="M98 125 Q102 130 105 125 Q108 130 112 125" stroke="#38212E" strokeWidth="2.2" strokeLinecap="round" fill="none" />
                )}
              </g>
            </g>
          </svg>
          <span className="dev-pill px-3 py-1 text-[10px] font-mono uppercase tracking-widest text-pink-300 mt-1">
            {moodLabel}
          </span>
        </div>

        {/* Specific Answers Chat Panel (No prompt suggestions!) */}
        <div className="md:col-span-8 flex flex-col gap-3">
          <div
            ref={logRef}
            className="h-56 overflow-y-auto rounded-2xl bg-black/45 border border-white/10 p-3.5 flex flex-col gap-2.5 text-xs custom-scroll"
          >
            {messages.map((m, i) => (
              <div
                key={i}
                className={`max-w-[90%] rounded-2xl px-4 py-2.5 leading-relaxed ${
                  m.sender === "user"
                    ? "self-end bg-[#ff6b1a] text-black font-bold"
                    : "self-start bg-white/10 text-white/90 border border-white/10"
                }`}
              >
                <p>{m.text}</p>
                {m.repoName && onOpenRepoPreview && (
                  <button
                    type="button"
                    onClick={() => onOpenRepoPreview(m.repoName)}
                    className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-cyan-300 hover:underline"
                  >
                    Open {m.repoName} ▶
                  </button>
                )}
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const val = input;
              setInput("");
              sendQuery(val);
            }}
            className="flex gap-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={langObj.placeholder}
              className="flex-1 min-w-0 rounded-full bg-white/10 border border-white/15 px-4 py-2.5 text-xs text-white placeholder:text-white/35 outline-none focus:border-[#ff6b1a]"
            />
            <button type="button" onClick={startMic} className="dev-btn-ghost px-3.5 py-2 text-xs" title="Voice input">
              🎙️
            </button>
            <button type="submit" disabled={busy} className="dev-btn-primary px-5 py-2 text-xs uppercase tracking-wider">
              {busy ? "..." : "Ask"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
