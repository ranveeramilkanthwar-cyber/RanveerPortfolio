"use client";
import { useEffect, useState } from "react";
import BrickBreakerInline from "@/components/BrickBreakerInline";

const SIGNAL_PHASES = [
  { label: "State: RED", red: true, yellow: false, green: false, sec: "3.0 s", note: "Full Stop" },
  { label: "State: RED + YELLOW", red: true, yellow: true, green: false, sec: "1.0 s", note: "Prepare" },
  { label: "State: GREEN", red: false, yellow: false, green: true, sec: "3.0 s", note: "Traffic Go" },
  { label: "State: GREEN BLINK", red: false, yellow: false, green: true, sec: "3.0 s", note: "3x Warning Blink" },
  { label: "State: YELLOW", red: false, yellow: true, green: false, sec: "1.5 s", note: "Clear Intersection" },
];

export default function LiveDashboards({ stats, calendar }) {
  const [tab, setTab] = useState("brick");
  const [trafficView, setTrafficView] = useState("dashboard");
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [blinkOn, setBlinkOn] = useState(true);

  useEffect(() => {
    const id = setInterval(() => setPhaseIdx((p) => (p + 1) % SIGNAL_PHASES.length), 2000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const id = setInterval(() => setBlinkOn((b) => !b), 350);
    return () => clearInterval(id);
  }, []);

  const phase = SIGNAL_PHASES[phaseIdx];
  const greenLit = phase.label === "State: GREEN BLINK" ? blinkOn : phase.green;

  return (
    <section id="dashboards" className="mt-12 scroll-mt-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
        <div>
          <span className="clay-pill px-3.5 py-1 text-[11px] font-extrabold text-teal-700 inline-block mb-2">
            INLINE ARCADE &amp; HARDWARE REFERENCES
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Playable Streak Game &amp; Live Dashboards
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: "brick", label: "🧱 Creamy-Cyan Brick Breaker" },
            { id: "traffic", label: "🚦 Traffic Light Dashboard" },
            { id: "telemetry", label: "📊 GitHub Telemetry" },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-4 py-2 rounded-2xl text-xs font-extrabold transition-all cursor-pointer ${
                tab === item.id ? "clay-btn-primary" : "clay-btn-soft text-slate-700"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {tab === "brick" && <BrickBreakerInline initialCalendar={calendar} />}

      {tab === "traffic" && (
        <div className="clay-card p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex flex-wrap gap-2">
              {[
                { id: "dashboard", label: "Web Serial Dashboard" },
                { id: "wiring", label: "Uno D8/D10/D12 Wiring" },
                { id: "timing", label: "11.5s Waveform" },
              ].map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setTrafficView(v.id)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold cursor-pointer ${
                    trafficView === v.id ? "bg-indigo-600 text-white" : "clay-pill text-slate-700"
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
            <div className="rounded-2xl overflow-hidden border-2 border-white shadow-lg bg-slate-900">
              <img
                src={
                  trafficView === "wiring"
                    ? "/previews/traffic-light-wiring.png"
                    : trafficView === "timing"
                    ? "/previews/traffic-light-timing.png"
                    : "/previews/traffic-light-dashboard.png"
                }
                alt="Arduino Traffic Light Reference View"
                className="w-full h-auto"
              />
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <span className="clay-pill px-3 py-1 text-[11px] font-extrabold text-emerald-700 inline-block">
              HARDWARE + WEB SERIAL TELEMETRY
            </span>
            <h3 className="text-2xl font-black text-slate-900">Arduino Traffic Light Controller</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Verified on ATmega328P with zero dark-gap transitions, 220 Ω resistor safety, and real-time browser telemetry.
            </p>
            <div className="clay-card p-4 rounded-2xl flex items-center gap-4">
              <div className="bg-slate-900 rounded-2xl p-2.5 flex flex-col gap-2 border-2 border-white shadow-inner">
                <span className={`w-6 h-6 rounded-full ${phase.red ? "bg-rose-500 shadow-[0_0_12px_#f43f5e]" : "bg-slate-700"}`} />
                <span className={`w-6 h-6 rounded-full ${phase.yellow ? "bg-amber-400 shadow-[0_0_12px_#fbbf24]" : "bg-slate-700"}`} />
                <span className={`w-6 h-6 rounded-full ${greenLit ? "bg-emerald-400 shadow-[0_0_12px_#34d399]" : "bg-slate-700"}`} />
              </div>
              <div>
                <span className="text-[11px] font-extrabold text-indigo-600 block">LIVE MINI SIMULATOR</span>
                <strong className="text-base font-black text-slate-900 block">{phase.label}</strong>
                <span className="text-xs font-semibold text-slate-500">{phase.note} · {phase.sec}</span>
              </div>
            </div>
            <a
              href="https://github.com/ranveeramilkanthwar-cyber/arduino-traffic-light"
              target="_blank"
              rel="noopener noreferrer"
              className="clay-btn-primary px-5 py-3 text-xs font-extrabold inline-block"
            >
              arduino-traffic-light ↗
            </a>
          </div>
        </div>
      )}

      {tab === "telemetry" && (
        <div className="clay-card p-6 sm:p-8 space-y-5">
          <div className="rounded-2xl overflow-hidden border-2 border-white shadow-md">
            <img src="/previews/github-telemetry.png" alt="GitHub Telemetry Summary" className="w-full h-auto" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {stats.languages.slice(0, 4).map((l) => (
              <div key={l.name} className="clay-card p-4 rounded-2xl text-center">
                <span className="text-xs font-bold text-slate-500 block">{l.name}</span>
                <strong className="text-2xl font-black text-indigo-600">{l.count}</strong>
                <span className="text-[11px] text-slate-500 block">repos</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
