"use client";
import { useEffect, useRef, useState } from "react";
import model from "@/data/knowledge_model.json";

export default function BunnyAssistant({ liveRepos = [], onOpenRepoPreview, autoFocus = false }) {
  const [langCode, setLangCode] = useState("en");
  const [voiceOn, setVoiceOn] = useState(true);
  const [mood, setMood] = useState("wave");
  const [moodLabel, setMoodLabel] = useState("👋 Waving Hello!");
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState([
    { sender: "bot", text: model.languages[0].greeting, repoName: null },
  ]);
  const logRef = useRef(null);
  const inputRef = useRef(null);

  const langObj = model.languages.find((l) => l.code === langCode) || model.languages[0];

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [messages]);

  function speak(text, bcp47) {
    if (!voiceOn || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = bcp47 || "en-IN";
      utter.rate = 1.04;
      utter.pitch = 1.15;
      utter.onstart = () => {
        setMood("talk");
        setMoodLabel("🗣️ Talking...");
      };
      utter.onend = () => {
        setMood("idle");
        setMoodLabel("✨ Ready to Chat");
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
    setMoodLabel("🤔 Thinking...");

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: q, lang: langCode, liveRepos }),
      });
      const data = await res.json();
      setMood(data.mood || "talk");
      setMoodLabel(data.label || "✨ Answered");
      setMessages((m) => [...m, { sender: "bot", text: data.reply, repoName: data.repoName }]);
      speak(data.reply, langObj.bcp47);
    } catch {
      setMood("idle");
      setMoodLabel("✨ Ready");
      setMessages((m) => [...m, { sender: "bot", text: langObj.greeting }]);
    } finally {
      setBusy(false);
    }
  }

  function handleLanguageChange(nextCode) {
    setLangCode(nextCode);
    const nextLang = model.languages.find((l) => l.code === nextCode) || model.languages[0];
    setMood("wave");
    setMoodLabel(`🌍 ${nextLang.name}`);
    setMessages((m) => [...m, { sender: "bot", text: nextLang.greeting }]);
    speak(nextLang.greeting, nextLang.bcp47);
  }

  function startMic() {
    const Rec = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!Rec) {
      setMessages((m) => [...m, { sender: "bot", text: "Voice input requires Chrome or Edge. Please type below!" }]);
      return;
    }
    const rec = new Rec();
    rec.lang = langObj.bcp47 || "en-IN";
    setMood("think");
    setMoodLabel("🎙️ Listening...");
    rec.onresult = (ev) => {
      const text = ev.results?.[0]?.[0]?.transcript || "";
      if (text) sendQuery(text);
    };
    rec.onerror = () => {
      setMood("idle");
      setMoodLabel("✨ Ready");
    };
    rec.start();
  }

  return (
    <div id="bunny-ai" className="clay-card p-6 bg-gradient-to-br from-[#e8fbfa]/90 via-white/90 to-[#fff1f7]/90">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <span className="clay-pill px-3 py-1 text-[10.5px] font-extrabold text-pink-600 inline-block mb-1.5">
            LEFT-CENTER STANDING BUNNY AI · 36 LANGUAGES
          </span>
          <h2 className="text-xl font-black text-slate-900">🐰 Ask Ranveer&apos;s Bunny Assistant</h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={langCode}
            onChange={(e) => handleLanguageChange(e.target.value)}
            aria-label="Select chat language"
            className="clay-pill px-3 py-1.5 text-xs font-bold text-slate-800 outline-none cursor-pointer"
          >
            {model.languages.map((l) => (
              <option key={l.code} value={l.code}>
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
            className="clay-btn-soft px-3 py-1.5 text-xs font-extrabold cursor-pointer"
          >
            {voiceOn ? "🗣️ Talk: ON" : "🔇 Talk: OFF"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
        {/* Standing Cute Original Fluffy Bunny (Installow Style + Gestures/Expressions) */}
        <div className="sm:col-span-4 flex flex-col items-center justify-center rounded-3xl bg-gradient-to-b from-[#fff1f7] to-[#e8fbfa] border-2 border-white p-3 shadow-inner">
          <svg viewBox="0 0 210 250" className="w-40 h-48" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="105" cy="236" rx="46" ry="10" fill="#e8c8d4" fillOpacity="0.8" />
            <g className={mood === "happy" ? "animate-bounce" : ""}>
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
                transform={`rotate(${mood === "wave" || mood === "talk" ? 28 : mood === "refuse" ? 35 : -18} 144 160)`}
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
          <span className="clay-pill px-3 py-1 text-[11px] font-extrabold text-rose-700 mt-1">{moodLabel}</span>
        </div>

        {/* Chat Log + Controls */}
        <div className="sm:col-span-8 flex flex-col gap-2.5">
          <div
            ref={logRef}
            className="h-52 overflow-y-auto rounded-2xl bg-white/85 border-2 border-white p-3 flex flex-col gap-2 text-xs shadow-inner"
          >
            {messages.map((m, i) => (
              <div
                key={i}
                className={`max-w-[90%] rounded-2xl px-3.5 py-2 font-semibold leading-relaxed ${
                  m.sender === "user"
                    ? "self-end bg-gradient-to-r from-indigo-500 to-pink-500 text-white"
                    : "self-start bg-sky-50 text-slate-800 border border-sky-100"
                }`}
              >
                <p>{m.text}</p>
                {m.repoName && onOpenRepoPreview && (
                  <button
                    type="button"
                    onClick={() => onOpenRepoPreview(m.repoName)}
                    className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-extrabold text-indigo-700 underline cursor-pointer"
                  >
                    🔍 Preview {m.repoName} in popup
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              "Who is Ranveer?",
              "Newest repo?",
              "Tell me about arduino-traffic-light",
              "Show AI & 3D projects",
            ].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendQuery(q)}
                className="clay-pill px-2.5 py-1 text-[11px] font-bold text-indigo-700 hover:bg-indigo-50 cursor-pointer"
              >
                {q}
              </button>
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
              className="flex-1 rounded-2xl bg-white/95 border-2 border-white px-3.5 py-2 text-xs font-semibold text-slate-800 shadow-sm outline-none focus:ring-2 focus:ring-indigo-300"
            />
            <button type="button" onClick={startMic} className="clay-btn-soft px-3 py-2 text-xs cursor-pointer" title="Speak">
              🎙️
            </button>
            <button type="submit" disabled={busy} className="clay-btn-primary px-4 py-2 text-xs font-extrabold cursor-pointer">
              {busy ? "..." : "Send"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
