"use client";
import { useEffect, useRef, useState } from "react";

const SECTION_IMAGES = [
  { id: null, src: "/photo/hero.webp" },
  { id: "work-section", src: "/photo/project.webp" },
  { id: "about-section", src: "/photo/about.webp" },
  { id: "contact-section", src: "/photo/contact.webp" },
];

export default function VideoScrub() {
  const fwdRef = useRef(null);
  const revRef = useRef(null);
  const mobileLayersRef = useRef([]);
  const [mounted, setMounted] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 640);
    checkMobile();
    setMounted(true);
    window.addEventListener("resize", checkMobile, { passive: true });
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Desktop: bidirectional exact scroll-synced 60fps dual-video scrub (top<->bottom & bottom<->top)
  useEffect(() => {
    if (!mounted || isMobile) return;

    const fwd = fwdRef.current;
    const rev = revRef.current;
    if (!fwd || !rev) return;

    let fwdDur = 0;
    let revDur = 0;
    let raf = null;
    let prevT = performance.now();
    let maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

    const readRawScroll = () => {
      const lenis = typeof window !== "undefined" ? window.__portfolioLenis : null;
      return lenis && typeof lenis.scroll === "number" ? lenis.scroll : window.scrollY;
    };

    const readMaxScroll = () => {
      const lenis = typeof window !== "undefined" ? window.__portfolioLenis : null;
      if (lenis && typeof lenis.limit === "number" && lenis.limit > 0) {
        return lenis.limit;
      }
      return Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    };

    const calcBounds = () => {
      maxScroll = readMaxScroll();
    };
    calcBounds();

    const getProg = () => (maxScroll > 0 ? Math.min(1, Math.max(0, readRawScroll() / maxScroll)) : 0);
    let smoothProg = getProg();
    let prevSmoothProg = smoothProg;
    let activeEl = fwd;
    let lastDir = 1; // +1 forward (down), -1 reverse (up)

    window.addEventListener("load", calcBounds, { once: true });
    window.addEventListener("resize", calcBounds, { passive: true });
    const ro = new ResizeObserver(calcBounds);
    ro.observe(document.body);

    const show = (el) => {
      if (activeEl === el) return;
      activeEl = el;
      fwd.style.opacity = el === fwd ? "1" : "0";
      rev.style.opacity = el === rev ? "1" : "0";
    };

    // Non-overlapping exact seek queues (never use lossy keyframe fastSeek)
    let fwdSeeking = false;
    let fwdPend = null;
    const flushFwd = () => {
      if (fwdPend === null || !fwdDur) {
        fwdSeeking = false;
        return;
      }
      const t = fwdPend;
      fwdPend = null;
      if (Math.abs(fwd.currentTime - t) < 0.014) {
        fwdSeeking = false;
        return;
      }
      fwdSeeking = true;
      fwd.currentTime = t;
    };
    const seekFwd = (t) => {
      if (!fwdDur) return;
      fwdPend = Math.max(0, Math.min(fwdDur - 0.004, t));
      if (!fwdSeeking) flushFwd();
    };
    fwd.addEventListener("seeked", flushFwd);

    let revSeeking = false;
    let revPend = null;
    const flushRev = () => {
      if (revPend === null || !revDur) {
        revSeeking = false;
        return;
      }
      const t = revPend;
      revPend = null;
      if (Math.abs(rev.currentTime - t) < 0.014) {
        revSeeking = false;
        return;
      }
      revSeeking = true;
      rev.currentTime = t;
    };
    const seekRev = (t) => {
      if (!revDur) return;
      revPend = Math.max(0, Math.min(revDur - 0.004, t));
      if (!revSeeking) flushRev();
    };
    rev.addEventListener("seeked", flushRev);

    // Keep standby reverse/forward video tightly aligned so direction reversal never jumps
    let lastStandbySyncAt = 0;
    const syncStandby = (now, keepRevSynced, fwdTgt, revTgt) => {
      if (now - lastStandbySyncAt < 80) return;
      if (keepRevSynced) {
        if (revDur && rev.readyState >= 1 && Math.abs(rev.currentTime - revTgt) > 0.06 && !revSeeking) {
          seekRev(revTgt);
          lastStandbySyncAt = now;
        }
      } else {
        if (fwdDur && fwd.readyState >= 1 && Math.abs(fwd.currentTime - fwdTgt) > 0.06 && !fwdSeeking) {
          seekFwd(fwdTgt);
          lastStandbySyncAt = now;
        }
      }
    };

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      if (!fwdDur) return;

      const dt = Math.min(0.05, Math.max((now - prevT) / 1000, 0.001));
      prevT = now;
      calcBounds();

      const rawProg = getProg();
      const lerpAlpha = 1 - Math.exp(-16 * dt);
      smoothProg += (rawProg - smoothProg) * lerpAlpha;
      if (Math.abs(rawProg - smoothProg) < 0.00015) smoothProg = rawProg;

      const deltaProg = smoothProg - prevSmoothProg;
      prevSmoothProg = smoothProg;
      const progVel = deltaProg / dt; // fraction of full page per second
      const absProgVel = Math.abs(progVel);

      if (deltaProg > 0.00001) lastDir = 1;
      else if (deltaProg < -0.00001) lastDir = -1;

      const effRevDur = revDur || fwdDur;
      const fwdTgt = Math.max(0, Math.min(fwdDur - 0.004, smoothProg * fwdDur));
      const revTgt = Math.max(0, Math.min(effRevDur - 0.004, (1 - smoothProg) * effRevDur));

      // Idle or exact boundary: lock both tracks precisely so scrolling up or down from rest is instant
      if (absProgVel < 0.002) {
        if (!fwd.paused) fwd.pause();
        if (!rev.paused) rev.pause();
        if (Math.abs(fwd.currentTime - fwdTgt) > 0.025) seekFwd(fwdTgt);
        if (revDur && rev.readyState >= 2 && Math.abs(rev.currentTime - revTgt) > 0.025) seekRev(revTgt);
        if (lastDir < 0 && revDur && rev.readyState >= 2 && Math.abs(rev.currentTime - revTgt) <= 0.08) {
          show(rev);
        } else {
          show(fwd);
        }
        return;
      }

      // Moving TOP -> BOTTOM (Forward)
      if (deltaProg >= 0) {
        if (!rev.paused) rev.pause();
        if (absProgVel >= 0.055 && smoothProg < 0.992) {
          const rate = Math.min(8, Math.max(0.25, absProgVel * fwdDur));
          if (Math.abs(fwd.playbackRate - rate) > 0.04) fwd.playbackRate = rate;
          if (Math.abs(fwd.currentTime - fwdTgt) > 0.22 && !fwdSeeking) seekFwd(fwdTgt);
          if (fwd.paused) fwd.play().catch(() => {});
        } else {
          if (!fwd.paused) fwd.pause();
          if (Math.abs(fwd.currentTime - fwdTgt) > 0.015) seekFwd(fwdTgt);
        }
        if (fwd.readyState >= 2) show(fwd);
        syncStandby(now, true, fwdTgt, revTgt);
        return;
      }

      // Moving BOTTOM -> TOP (Reverse)
      if (!fwd.paused) fwd.pause();
      const revReady = revDur > 0 && rev.readyState >= 2 && Math.abs(rev.currentTime - revTgt) <= 0.14;
      if (revReady) {
        if (absProgVel >= 0.055 && smoothProg > 0.008) {
          const rate = Math.min(8, Math.max(0.25, absProgVel * effRevDur));
          if (Math.abs(rev.playbackRate - rate) > 0.04) rev.playbackRate = rate;
          if (Math.abs(rev.currentTime - revTgt) > 0.22 && !revSeeking) seekRev(revTgt);
          if (rev.paused) rev.play().catch(() => {});
        } else {
          if (!rev.paused) rev.pause();
          if (Math.abs(rev.currentTime - revTgt) > 0.015) seekRev(revTgt);
        }
        show(rev);
        syncStandby(now, false, fwdTgt, revTgt);
      } else {
        // Pre-seek rev until ready, meanwhile smoothly track fwd backwards so zero flash/stall
        if (!rev.paused) rev.pause();
        seekRev(revTgt);
        if (Math.abs(fwd.currentTime - fwdTgt) > 0.015) seekFwd(fwdTgt);
        show(fwd);
      }
    };

    const onFwdEnded = () => {
      fwd.pause();
      if (fwdDur) fwd.currentTime = Math.max(0, fwdDur - 0.004);
    };
    const onRevEnded = () => {
      rev.pause();
      if (revDur) rev.currentTime = Math.max(0, revDur - 0.004);
    };
    fwd.addEventListener("ended", onFwdEnded);
    rev.addEventListener("ended", onRevEnded);

    const onRevMeta = () => {
      revDur = rev.duration || 0;
      if (revDur) {
        const initProg = getProg();
        rev.currentTime = Math.max(0, Math.min(revDur - 0.004, (1 - initProg) * revDur));
      }
    };
    if (rev.readyState >= 1) onRevMeta();
    else rev.addEventListener("loadedmetadata", onRevMeta, { once: true });

    const setupFwd = () => {
      fwdDur = fwd.duration || 0;
      const initProg = getProg();
      smoothProg = initProg;
      prevSmoothProg = initProg;
      if (fwdDur) {
        fwd.currentTime = Math.max(0, Math.min(fwdDur - 0.004, initProg * fwdDur));
      }
      // Warm reverse decoder immediately so bottom-to-top starts instantaneously
      rev.play().then(() => {
        rev.pause();
        if (revDur) rev.currentTime = Math.max(0, Math.min(revDur - 0.004, (1 - initProg) * revDur));
      }).catch(() => {});
      raf = requestAnimationFrame(frame);
    };

    if (fwd.readyState >= 1) setupFwd();
    else fwd.addEventListener("loadedmetadata", setupFwd, { once: true });

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", calcBounds);
      fwd.removeEventListener("seeked", flushFwd);
      rev.removeEventListener("seeked", flushRev);
      fwd.removeEventListener("ended", onFwdEnded);
      rev.removeEventListener("ended", onRevEnded);
    };
  }, [isMobile, mounted]);

  // Mobile: full-page bidirectional crossfade + smooth parallax top<->bottom
  useEffect(() => {
    if (!mounted || !isMobile) return;

    let rafId = null;
    let prevT = performance.now();
    let smoothProg = 0;

    const frame = (now) => {
      rafId = requestAnimationFrame(frame);
      const dt = Math.min(0.05, Math.max((now - prevT) / 1000, 0.001));
      prevT = now;

      const lenis = typeof window !== "undefined" ? window.__portfolioLenis : null;
      const scrollY = lenis && typeof lenis.scroll === "number" ? lenis.scroll : window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const rawProg = Math.min(1, Math.max(0, scrollY / maxScroll));
      smoothProg += (rawProg - smoothProg) * (1 - Math.exp(-14 * dt));

      const layers = mobileLayersRef.current;
      if (!layers.length) return;

      const totalSteps = SECTION_IMAGES.length - 1;
      const scaled = smoothProg * totalSteps;
      const idx = Math.min(totalSteps - 1, Math.max(0, Math.floor(scaled)));
      const frac = scaled - idx;

      layers.forEach((l, i) => {
        if (!l) return;
        if (!l.style.backgroundImage && l.dataset.bg && (i === idx || i === idx + 1)) {
          l.style.backgroundImage = `url(${l.dataset.bg})`;
        }
        if (i === idx) {
          l.style.transform = `translate3d(0, ${-(frac * 6)}%, 0) scale(${1 + frac * 0.04})`;
          l.style.opacity = `${1 - frac}`;
          l.style.zIndex = "1";
        } else if (i === idx + 1) {
          l.style.transform = `translate3d(0, ${(1 - frac) * 12}%, 0) scale(${1.04 - frac * 0.04})`;
          l.style.opacity = `${frac}`;
          l.style.zIndex = "2";
        } else {
          l.style.opacity = "0";
          l.style.zIndex = "0";
        }
      });
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [isMobile, mounted]);

  if (!mounted) {
    return (
      <div className="fixed inset-0 z-0 bg-[#080808]">
        <div
          className="absolute inset-0 w-full h-full opacity-60"
          style={{
            backgroundImage: "url('/photo/hero.webp')",
            backgroundSize: "cover",
            backgroundPosition: "center top",
          }}
        />
        <div className="absolute inset-0 bg-black/45" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/25 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-black/35" />
      </div>
    );
  }

  const cls = "absolute inset-0 w-full h-full object-cover";
  const sty = { willChange: "opacity, transform", transform: "translateZ(0)" };

  if (isMobile) {
    return (
      <div className="fixed inset-0 z-0 overflow-hidden bg-[#080808]">
        {SECTION_IMAGES.map((sec, i) => (
          <div
            key={sec.src}
            ref={(el) => {
              mobileLayersRef.current[i] = el;
              if (el && i === 0) el.style.backgroundImage = `url(${sec.src})`;
            }}
            className="absolute inset-0 w-full h-full"
            data-bg={sec.src}
            style={{
              backgroundSize: "cover",
              backgroundPosition: "center top",
              transform: "translate3d(0, 0, 0)",
              opacity: i === 0 ? 1 : 0,
              willChange: "transform, opacity",
            }}
          />
        ))}
        <div className="absolute inset-0 bg-black/55 z-10" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-black/20 to-black/45 z-10" />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-0 bg-[#080808]">
      <img
        src="/photo/hero.webp"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-top"
      />
      <video
        ref={fwdRef}
        src="/videos/optimized.mp4"
        poster="/photo/hero.webp"
        className={cls}
        style={{ ...sty, opacity: 1 }}
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
        suppressHydrationWarning
      />
      <video
        ref={revRef}
        src="/videos/optimized-rev.mp4"
        className={cls}
        style={{ ...sty, opacity: 0 }}
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
        suppressHydrationWarning
      />
      <div className="absolute inset-0 bg-black/30" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/15 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-black/30" />
    </div>
  );
}
