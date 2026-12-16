"use client";
import { useEffect, useRef, useState } from "react";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const STREAK_COLORS = {
  FIRST_QUARTILE: "#5eead4",
  SECOND_QUARTILE: "#2dd4bf",
  THIRD_QUARTILE: "#0d9488",
  FOURTH_QUARTILE: "#115e59",
};

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export default function BrickBreakerInline({ initialCalendar }) {
  const canvasRef = useRef(null);
  const [calendar, setCalendar] = useState(initialCalendar);
  const [mode, setMode] = useState("streak");
  const [playerName, setPlayerName] = useState("guest");
  const [levelInput, setLevelInput] = useState(1);
  const [currentLevel, setCurrentLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [soundOn, setSoundOn] = useState(true);
  const [overlayState, setOverlayState] = useState({
    visible: true,
    title: "Ready to Break Your Daily Streak Bricks?",
    desc: "Move the slider with Mouse, Touch, or ← / → / A / D. Starts on My Streak; switch anytime to 1,000 Easy, 1,000 Medium, 1,000 Hard (with moving obstacles!), or Random!",
    btn: "▶ Play Right Here",
  });
  const [feed, setFeed] = useState("Playing My Streak · Exact creamy-cyan GitHub graph");

  const stateRef = useRef({
    bricks: [],
    voidCells: [],
    obstacles: [],
    monthLabels: [],
    balls: [],
    particles: [],
    powerUps: [],
    paddle: { x: 495, y: 404, w: 150, h: 14, baseW: 150, speed: 10 },
    keys: { left: false, right: false },
    running: false,
    score: 0,
    combo: 1,
    lives: 3,
    wideTimer: 0,
    mode: "streak",
    currentLevel: 1,
    bestScore: 0,
    soundOn: true,
    audioCtx: null,
  });

  useEffect(() => {
    stateRef.current.soundOn = soundOn;
  }, [soundOn]);

  // Auto-refresh live GitHub calendar
  useEffect(() => {
    let active = true;
    fetch("https://github-contributions-api.jogruber.de/v4/ranveeramilkanthwar-cyber?y=last")
      .then((r) => r.json())
      .then((d) => {
        if (!active || !d?.contributions?.length) return;
        const lvMap = ["NONE", "FIRST_QUARTILE", "SECOND_QUARTILE", "THIRD_QUARTILE", "FOURTH_QUARTILE"];
        const weeks = [];
        for (let i = 0; i < d.contributions.length; i += 7) {
          weeks.push({
            contributionDays: d.contributions.slice(i, i + 7).map((day) => ({
              date: day.date,
              contributionCount: day.count,
              contributionLevel: lvMap[day.level] || "NONE",
            })),
          });
        }
        setCalendar({
          totalContributions: d.total?.lastYear ?? d.contributions.reduce((s, x) => s + x.count, 0),
          weeks,
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  function getSaveKey(name) {
    const clean = (name || "guest").trim().toLowerCase().replace(/[^a-z0-9_-]/g, "") || "guest";
    return `ranveer_bb_save_v2:${clean}`;
  }

  function loadSave(name = playerName) {
    try {
      const raw = localStorage.getItem(getSaveKey(name));
      return raw ? JSON.parse(raw) : { easy: 1, medium: 1, hard: 1, bestScore: 0 };
    } catch {
      return { easy: 1, medium: 1, hard: 1, bestScore: 0 };
    }
  }

  function saveProgress(patch) {
    const cur = loadSave();
    const next = { ...cur, ...patch };
    stateRef.current.bestScore = Math.max(stateRef.current.bestScore, next.bestScore || 0);
    setBestScore(stateRef.current.bestScore);
    try {
      localStorage.setItem(getSaveKey(playerName), JSON.stringify(next));
    } catch {}
  }

  function beep(freq, dur = 0.055, type = "triangle") {
    if (!stateRef.current.soundOn) return;
    try {
      if (!stateRef.current.audioCtx) {
        stateRef.current.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      const ac = stateRef.current.audioCtx;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0.06, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
      osc.connect(g);
      g.connect(ac.destination);
      osc.start();
      osc.stop(ac.currentTime + dur);
    } catch {}
  }

  function buildStreak(cal) {
    const st = stateRef.current;
    st.bricks = [];
    st.voidCells = [];
    st.obstacles = [];
    st.monthLabels = [];
    const weeks = (cal?.weeks || []).slice(-53);
    const cw = 17.5;
    const ch = 17;
    const gx = 3;
    const gy = 3.5;
    const startX = 72;
    const startY = 44;
    let lastM = -1;

    weeks.forEach((week, wi) => {
      const days = week.contributionDays || [];
      if (days[0]?.date) {
        const m = new Date(`${days[0].date}T00:00:00`).getMonth();
        if (m !== lastM) {
          lastM = m;
          const mx = startX + wi * (cw + gx);
          if (!st.monthLabels.length || mx - st.monthLabels[st.monthLabels.length - 1].x >= 44) {
            st.monthLabels.push({ x: mx, label: MONTHS[m] });
          }
        }
      }
      days.slice(0, 7).forEach((day, di) => {
        const x = startX + wi * (cw + gx);
        const y = startY + di * (ch + gy);
        if (day.contributionCount > 0) {
          const hp = day.contributionLevel === "FOURTH_QUARTILE" ? 3 : day.contributionLevel === "THIRD_QUARTILE" ? 2 : 1;
          st.bricks.push({
            x,
            y,
            w: cw,
            h: ch,
            hp,
            color: STREAK_COLORS[day.contributionLevel] || "#2dd4bf",
            date: day.date,
            count: day.contributionCount,
            level: day.contributionLevel,
          });
        } else {
          st.voidCells.push({ x, y, w: cw, h: ch });
        }
      });
    });
    st.paddle.baseW = 152;
  }

  function buildGenerated(diff, lv) {
    const st = stateRef.current;
    st.bricks = [];
    st.voidCells = [];
    st.obstacles = [];
    st.monthLabels = [];
    const seed =
      diff === "random"
        ? Math.floor(Math.random() * 9999999)
        : (diff === "easy" ? 10000 : diff === "medium" ? 200000 : 500000) + lv * 97;
    const rng = mulberry32(seed);
    const cols = 22;
    const rows = diff === "easy" ? 6 : diff === "medium" ? 7 : 8;
    const cw = 42;
    const ch = 18;
    const gap = 5;
    const startX = (1140 - (cols * (cw + gap) - gap)) / 2;
    const startY = 38;
    const palette = ["#5eead4", "#38bdf8", "#a78bfa", "#fb7185", "#fbbf24"];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (!((lv % 4 === 0 && (r + c) % 2 === 0) || rng() > (diff === "easy" ? 0.25 : 0.16))) continue;
        const hp = diff === "easy" ? 1 : diff === "medium" ? (rng() > 0.65 ? 2 : 1) : rng() > 0.55 ? 3 : 2;
        st.bricks.push({
          x: startX + c * (cw + gap),
          y: startY + r * (ch + gap),
          w: cw,
          h: ch,
          hp,
          color: palette[(r + c + lv) % palette.length],
          date: `${diff.toUpperCase()} #${lv}`,
          count: hp * 10,
          level: hp >= 3 ? "FOURTH_QUARTILE" : "SECOND_QUARTILE",
        });
      }
    }

    if (diff === "hard" || (diff === "random" && rng() > 0.4)) {
      const obsCount = diff === "hard" ? Math.min(6, 2 + Math.floor((lv % 12) / 3)) : 2;
      for (let i = 0; i < obsCount; i++) {
        const x = 110 + i * ((1140 - 260) / Math.max(1, obsCount - 1));
        st.obstacles.push({
          x: Math.min(1040, x),
          y: 248 + (i % 2) * 34,
          w: 78,
          h: 14,
          vx: (i % 2 === 0 ? 1 : -1) * (1.2 + (lv % 5) * 0.25),
        });
      }
    }
    st.paddle.baseW = diff === "easy" ? 170 : diff === "medium" ? 145 : 120;
  }

  function resetBall() {
    const st = stateRef.current;
    const spd = st.mode === "hard" ? 6.4 : st.mode === "medium" ? 5.6 : 5.0;
    st.balls = [
      {
        x: st.paddle.x + st.paddle.w / 2,
        y: st.paddle.y - 9,
        vx: spd * 0.72 * (Math.random() > 0.5 ? 1 : -1),
        vy: -spd,
        r: 8,
        trail: [],
      },
    ];
  }

  function chooseMode(nextMode, explicitLv = null) {
    const st = stateRef.current;
    st.running = false;
    st.mode = nextMode;
    setMode(nextMode);
    const saved = loadSave();
    st.bestScore = saved.bestScore || 0;
    setBestScore(st.bestScore);

    let lv = 1;
    if (nextMode === "streak") {
      buildStreak(calendar);
      setFeed("Playing My Streak · Auto-synced with GitHub daily streak graph!");
    } else if (nextMode === "random") {
      buildGenerated("random", 1);
      setFeed("Playing Random Level · Procedural bricks & obstacles!");
    } else {
      lv = Math.max(1, Math.min(1000, explicitLv ?? saved[nextMode] ?? 1));
      st.currentLevel = lv;
      setCurrentLevel(lv);
      setLevelInput(lv);
      buildGenerated(nextMode, lv);
      setFeed(`Resumed ${nextMode.toUpperCase()} Level ${lv} / 1000 (Saved for ${playerName})`);
    }
    st.paddle.w = st.paddle.baseW;
    st.paddle.x = (1140 - st.paddle.w) / 2;
    resetBall();
    setOverlayState({
      visible: true,
      title: nextMode === "streak" ? "Ready to Break Your Daily Streak Bricks?" : `${nextMode.toUpperCase()} Mode — Level ${nextMode === "random" ? "Random" : lv}`,
      desc: "Control the slider with Mouse, Touch, or ← / → / A / D. Hard levels include solid moving obstacles!",
      btn: "▶ Play Right Here",
    });
  }

  function startPlaying() {
    const st = stateRef.current;
    st.score = 0;
    st.combo = 1;
    st.lives = 3;
    st.wideTimer = 0;
    st.particles = [];
    st.powerUps = [];
    setScore(0);
    setLives(3);
    if (st.mode === "streak") buildStreak(calendar);
    else if (st.mode === "random") buildGenerated("random", 1);
    else buildGenerated(st.mode, st.currentLevel);
    st.paddle.w = st.paddle.baseW;
    st.paddle.x = (1140 - st.paddle.w) / 2;
    resetBall();
    st.running = true;
    setOverlayState((o) => ({ ...o, visible: false }));
  }

  useEffect(() => {
    chooseMode("streak");
  }, [calendar]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (document.activeElement && ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) return;
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") stateRef.current.keys.left = true;
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") stateRef.current.keys.right = true;
    };
    const onKeyUp = (e) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") stateRef.current.keys.left = false;
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") stateRef.current.keys.right = false;
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    let rafId = 0;
    const frame = () => {
      const st = stateRef.current;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");

      if (st.keys.left) st.paddle.x -= st.paddle.speed;
      if (st.keys.right) st.paddle.x += st.paddle.speed;
      st.paddle.x = Math.max(12, Math.min(1140 - st.paddle.w - 12, st.paddle.x));
      if (st.wideTimer > 0 && --st.wideTimer === 0) st.paddle.w = st.paddle.baseW;

      for (let i = st.particles.length - 1; i >= 0; i--) {
        const p = st.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.035;
        if (p.life <= 0) st.particles.splice(i, 1);
      }

      if (st.running) {
        for (const ob of st.obstacles) {
          ob.x += ob.vx;
          if (ob.x <= 40 || ob.x + ob.w >= 1100) ob.vx = -ob.vx;
        }
        for (let i = st.powerUps.length - 1; i >= 0; i--) {
          const pu = st.powerUps[i];
          pu.y += pu.vy;
          if (pu.y >= st.paddle.y - 8 && pu.y <= st.paddle.y + st.paddle.h && pu.x >= st.paddle.x && pu.x <= st.paddle.x + st.paddle.w) {
            beep(760, 0.1, "sine");
            if (pu.kind === "WIDE") {
              st.paddle.w = st.paddle.baseW + 65;
              st.wideTimer = 540;
            } else if (st.balls.length < 4 && st.balls[0]) {
              st.balls.push({ x: st.balls[0].x, y: st.balls[0].y, vx: -st.balls[0].vx, vy: st.balls[0].vy, r: 8, trail: [] });
            }
            st.powerUps.splice(i, 1);
          } else if (pu.y > 460) {
            st.powerUps.splice(i, 1);
          }
        }

        for (let bi = st.balls.length - 1; bi >= 0; bi--) {
          const ball = st.balls[bi];
          ball.trail.push({ x: ball.x, y: ball.y });
          if (ball.trail.length > 7) ball.trail.shift();
          ball.x += ball.vx;
          ball.y += ball.vy;

          if (ball.x - ball.r <= 8) { ball.x = 8 + ball.r; ball.vx = Math.abs(ball.vx); beep(280); }
          if (ball.x + ball.r >= 1132) { ball.x = 1132 - ball.r; ball.vx = -Math.abs(ball.vx); beep(280); }
          if (ball.y - ball.r <= 8) { ball.y = 8 + ball.r; ball.vy = Math.abs(ball.vy); beep(320); }

          for (const ob of st.obstacles) {
            if (ball.x + ball.r >= ob.x && ball.x - ball.r <= ob.x + ob.w && ball.y + ball.r >= ob.y && ball.y - ball.r <= ob.y + ob.h) {
              ball.vy = ball.y < ob.y + ob.h / 2 ? -Math.abs(ball.vy) : Math.abs(ball.vy);
              beep(190, 0.04, "square");
              break;
            }
          }

          if (ball.vy > 0 && ball.y + ball.r >= st.paddle.y && ball.y - ball.r <= st.paddle.y + st.paddle.h && ball.x >= st.paddle.x - 4 && ball.x <= st.paddle.x + st.paddle.w + 4) {
            const hit = (ball.x - (st.paddle.x + st.paddle.w / 2)) / (st.paddle.w / 2);
            const speed = Math.min(9.5, Math.hypot(ball.vx, ball.vy) * 1.01);
            const angle = hit * (Math.PI / 3);
            ball.vx = speed * Math.sin(angle);
            ball.vy = -speed * Math.cos(angle);
            ball.y = st.paddle.y - ball.r - 1;
            st.combo = 1;
            beep(440);
          }

          for (let k = st.bricks.length - 1; k >= 0; k--) {
            const b = st.bricks[k];
            if (ball.x + ball.r >= b.x && ball.x - ball.r <= b.x + b.w && ball.y + ball.r >= b.y && ball.y - ball.r <= b.y + b.h) {
              const ox = Math.min(ball.x + ball.r - b.x, b.x + b.w - (ball.x - ball.r));
              const oy = Math.min(ball.y + ball.r - b.y, b.y + b.h - (ball.y - ball.r));
              if (ox < oy) ball.vx = -ball.vx;
              else ball.vy = -ball.vy;
              b.hp--;
              for (let p = 0; p < (b.hp <= 0 ? 10 : 5); p++) {
                const a = Math.random() * Math.PI * 2;
                const s = 1.2 + Math.random() * 3.5;
                st.particles.push({ x: b.x + b.w / 2, y: b.y + b.h / 2, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, color: b.color });
              }
              if (b.hp <= 0) {
                st.score += b.count * 10 * st.combo;
                st.combo = Math.min(12, st.combo + 1);
                setScore(st.score);
                saveProgress({ bestScore: Math.max(st.bestScore, st.score) });
                setFeed(`Cleared: ${b.date} (${b.count} commits) · Score: ${st.score}`);
                beep(500 + st.combo * 30);
                if (b.level === "FOURTH_QUARTILE" || Math.random() < 0.14) {
                  st.powerUps.push({ x: b.x + b.w / 2, y: b.y + b.h / 2, vy: 2.5, kind: Math.random() < 0.5 ? "WIDE" : "MULTI" });
                }
                st.bricks.splice(k, 1);
              } else {
                st.score += 20;
                setScore(st.score);
                beep(370);
              }
              break;
            }
          }
          if (ball.y - ball.r > 440) st.balls.splice(bi, 1);
        }

        if (st.bricks.length === 0) {
          st.running = false;
          beep(880, 0.25, "sine");
          let nextLv = st.currentLevel;
          if (st.mode === "easy" || st.mode === "medium" || st.mode === "hard") {
            nextLv = Math.min(1000, st.currentLevel + 1);
            st.currentLevel = nextLv;
            setCurrentLevel(nextLv);
            setLevelInput(nextLv);
            saveProgress({ [st.mode]: nextLv, bestScore: Math.max(st.bestScore, st.score) });
          }
          setOverlayState({
            visible: true,
            title: st.mode === "streak" ? "🏆 GitHub Streak Cleared!" : `🏆 Level Cleared! Next: #${nextLv}`,
            desc: `Score: ${st.score.toLocaleString()} · Saved automatically for ${playerName}!`,
            btn: st.mode === "streak" ? "Play Again" : `▶ Play Level ${nextLv}`,
          });
        } else if (st.balls.length === 0) {
          st.lives--;
          st.combo = 1;
          setLives(st.lives);
          if (st.lives <= 0) {
            st.running = false;
            beep(160, 0.28, "sawtooth");
            setOverlayState({
              visible: true,
              title: "💥 Out of Lives!",
              desc: `Score: ${st.score.toLocaleString()} · Progress saved for ${playerName}.`,
              btn: "Retry Level",
            });
          } else {
            resetBall();
          }
        }
      }

      // Draw Creamy Cyan Canvas (#e6fbf9)
      ctx.fillStyle = "#e6fbf9";
      ctx.fillRect(0, 0, 1140, 440);
      ctx.strokeStyle = "rgba(13, 148, 136, 0.08)";
      ctx.lineWidth = 1;
      for (let x = 0; x < 1140; x += 32) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 440); ctx.stroke();
      }

      if (st.mode === "streak") {
        ctx.fillStyle = "#0f766e";
        ctx.font = "bold 11px Segoe UI";
        ctx.textAlign = "left";
        for (const m of st.monthLabels) ctx.fillText(m.label, m.x, 28);
        ctx.textAlign = "right";
        ctx.fillText("Mon", 60, 44 + 20.5 + 12);
        ctx.fillText("Wed", 60, 44 + 3 * 20.5 + 12);
        ctx.fillText("Fri", 60, 44 + 5 * 20.5 + 12);
      }

      ctx.fillStyle = "#d9f4f1";
      ctx.strokeStyle = "#9ee5de";
      ctx.lineWidth = 1;
      for (const c of st.voidCells) {
        ctx.beginPath(); ctx.roundRect(c.x, c.y, c.w, c.h, 3.5); ctx.fill(); ctx.stroke();
      }

      for (const b of st.bricks) {
        ctx.fillStyle = b.color;
        ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 4); ctx.fill();
        ctx.strokeStyle = b.hp > 1 ? "#ffffff" : "#99f6e4";
        ctx.lineWidth = b.hp > 1 ? 1.8 : 1;
        ctx.stroke();
      }

      for (const ob of st.obstacles) {
        ctx.fillStyle = "#475569";
        ctx.beginPath(); ctx.roundRect(ob.x, ob.y, ob.w, ob.h, 6); ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      for (const pu of st.powerUps) {
        ctx.fillStyle = pu.kind === "WIDE" ? "#fbbf24" : "#38bdf8";
        ctx.beginPath(); ctx.roundRect(pu.x - 19, pu.y - 9, 38, 18, 9); ctx.fill();
        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 10px Segoe UI";
        ctx.textAlign = "center";
        ctx.fillText(pu.kind, pu.x, pu.y + 3.5);
      }

      const grad = ctx.createLinearGradient(st.paddle.x, 0, st.paddle.x + st.paddle.w, 0);
      grad.addColorStop(0, "#06b6d4");
      grad.addColorStop(0.5, "#6366f1");
      grad.addColorStop(1, "#ec4899");
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.roundRect(st.paddle.x, st.paddle.y, st.paddle.w, st.paddle.h, 7); ctx.fill();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2; ctx.stroke();

      for (const ball of st.balls) {
        ctx.fillStyle = "#0f766e";
        ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.5; ctx.stroke();
      }

      for (const p of st.particles) {
        ctx.save(); ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.color;
        ctx.fillRect(p.x - 2.5, p.y - 2.5, 5, 5); ctx.restore();
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  return (
    <div className="clay-card p-5 sm:p-7 bg-gradient-to-br from-[#e6fbf9] via-[#f2fdfc] to-[#dcf7f5]">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-4">
        <div>
          <span className="clay-pill px-3 py-1 text-[10.5px] font-extrabold text-teal-700 inline-block mb-1.5">
            EXACT GITHUB STREAK GRAPH · CREAMY CYAN · PLAYABLE INLINE
          </span>
          <h3 className="text-2xl font-black text-slate-900">🧱 Contribution Brick Breaker</h3>
          <p className="text-xs font-semibold text-slate-600 mt-0.5">
            Starts on <strong>My Streak</strong> ({calendar?.totalContributions || 860} contributions) · 3,000+ levels with obstacles &amp; saved player progress
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            ["MODE", mode === "streak" ? "My Streak" : mode.toUpperCase()],
            ["LEVEL", mode === "streak" ? "Live" : mode === "random" ? "RNG" : `${currentLevel}/1000`],
            ["SCORE", score],
            ["BEST", bestScore],
            ["LIVES", lives],
          ].map(([k, v]) => (
            <div key={k} className="clay-card px-3 py-1.5 rounded-2xl text-center min-w-[68px]">
              <span className="text-[9.5px] font-extrabold text-slate-500 block">{k}</span>
              <strong className="text-sm font-black text-teal-700">{v}</strong>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex flex-wrap gap-1.5">
          {[
            ["streak", "My Streak"],
            ["easy", "Easy (1–1000)"],
            ["medium", "Medium (1–1000)"],
            ["hard", "Hard + Obstacles (1–1000)"],
            ["random", "🎲 Random"],
          ].map(([m, label]) => (
            <button
              key={m}
              type="button"
              onClick={() => chooseMode(m)}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer ${
                mode === m ? "clay-btn-primary" : "clay-btn-soft text-slate-700"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <label className="flex items-center gap-1 text-slate-600">
            Player:
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              onBlur={() => chooseMode(mode)}
              className="clay-pill px-2.5 py-1 w-24 text-xs text-slate-800"
            />
          </label>
          <label className="flex items-center gap-1 text-slate-600">
            Lv:
            <input
              type="number"
              min={1}
              max={1000}
              value={levelInput}
              onChange={(e) => setLevelInput(Number(e.target.value))}
              className="clay-pill px-2.5 py-1 w-16 text-xs text-slate-800"
            />
          </label>
          <button
            type="button"
            onClick={() => chooseMode(mode === "streak" || mode === "random" ? "easy" : mode, levelInput)}
            className="clay-btn-soft px-3 py-1 text-xs font-extrabold cursor-pointer"
          >
            Go
          </button>
          <button type="button" onClick={() => setSoundOn((s) => !s)} className="clay-btn-soft px-3 py-1 text-xs cursor-pointer">
            {soundOn ? "🔊" : "🔇"}
          </button>
          <button type="button" onClick={startPlaying} className="clay-btn-primary px-3 py-1 text-xs font-extrabold cursor-pointer">
            Restart
          </button>
        </div>
      </div>

      <div className="relative rounded-2xl overflow-hidden border-2 border-white bg-[#e6fbf9] shadow-inner">
        <canvas
          ref={canvasRef}
          width={1140}
          height={440}
          className="block w-full h-auto cursor-none"
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            stateRef.current.paddle.x = ((e.clientX - rect.left) * 1140) / rect.width - stateRef.current.paddle.w / 2;
          }}
          onTouchMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            stateRef.current.paddle.x = ((e.touches[0].clientX - rect.left) * 1140) / rect.width - stateRef.current.paddle.w / 2;
          }}
        />
        {overlayState.visible && (
          <div className="absolute inset-0 bg-[#e6fbf9]/75 backdrop-blur-md flex items-center justify-center p-4">
            <div className="clay-card p-6 max-w-md text-center">
              <span className="clay-pill px-3 py-1 text-[10px] font-extrabold text-teal-700 inline-block mb-2">
                PLAYABLE ON THIS SCREEN
              </span>
              <h4 className="text-xl font-black text-slate-900">{overlayState.title}</h4>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">{overlayState.desc}</p>
              <button type="button" onClick={startPlaying} className="clay-btn-primary px-6 py-2.5 text-xs font-extrabold mt-4 cursor-pointer">
                {overlayState.btn}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap justify-between items-center gap-2 mt-3 text-xs">
        <span className="font-extrabold text-teal-800">{feed}</span>
        <span className="text-slate-600 font-semibold">Saved per player locally · Hard mode includes moving bumper obstacles</span>
      </div>
    </div>
  );
}
