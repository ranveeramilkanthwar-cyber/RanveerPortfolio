"use client";
import { useEffect, useRef, useState } from "react";

const SECTION_IMAGES = [
  { id: null, src: "/photo/hero.webp" },
  { id: "about-section", src: "/photo/about.webp" },
  { id: "work-section", src: "/photo/project.webp" },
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

  useEffect(() => {
    if (!mounted || isMobile) return;

    const fwd = fwdRef.current;
    const rev = revRef.current;
    if (!fwd || !rev) return;

    let duration = 0;
    let raf = null;
    let prevY = window.scrollY;
    let prevT = performance.now();
    let vel = 0;
    let frozenSnap = null;
    let activeEl = fwd;

    const FREEZE_VEL = 5;
    const PLAY_VEL = 90;
    const EDGE = 0.12;

    let maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    let videoEndScroll = maxScroll;

    const calcVideoEnd = () => {
      const contact = document.getElementById("contact-section");
      maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (contact) {
        videoEndScroll = Math.max(1, contact.offsetTop + contact.offsetHeight * 0.5 - window.innerHeight * 0.5);
      } else {
        videoEndScroll = maxScroll;
      }
    };
    calcVideoEnd();
    window.addEventListener("load", calcVideoEnd, { once: true });
    window.addEventListener("resize", calcVideoEnd, { passive: true });
    const ro = new ResizeObserver(calcVideoEnd);
    ro.observe(document.body);

    const show = (el) => {
      if (activeEl === el) return;
      activeEl = el;
      fwd.style.opacity = el === fwd ? "1" : "0";
      rev.style.opacity = el === rev ? "1" : "0";
    };

    let fwdSeeking = false;
    let fwdPend = null;
    const flushFwd = () => {
      if (!fwdPend) {
        fwdSeeking = false;
        return;
      }
      const { t, fast } = fwdPend;
      fwdPend = null;
      if (Math.abs(fwd.currentTime - t) < 0.033) {
        fwdSeeking = false;
        return;
      }
      fwdSeeking = true;
      fast && fwd.fastSeek ? fwd.fastSeek(t) : (fwd.currentTime = t);
    };
    const seekFwd = (t, fast = false) => {
      fwdPend = { t: Math.max(0, Math.min(duration, t)), fast };
      if (!fwdSeeking) flushFwd();
    };
    fwd.addEventListener("seeked", flushFwd);

    let revSeeking = false;
    let revPend = null;
    const flushRev = () => {
      if (!revPend) {
        revSeeking = false;
        return;
      }
      const { t, fast } = revPend;
      revPend = null;
      if (Math.abs(rev.currentTime - t) < 0.033) {
        revSeeking = false;
        return;
      }
      revSeeking = true;
      fast && rev.fastSeek ? rev.fastSeek(t) : (rev.currentTime = t);
    };
    const seekRev = (t, fast = false) => {
      revPend = { t: Math.max(0, Math.min(duration, t)), fast };
      if (!revSeeking) flushRev();
    };
    rev.addEventListener("seeked", flushRev);

    let fwdSyncAt = 0;
    let revSyncAt = 0;
    const bgSyncFwd = (t, now) => {
      if (now - fwdSyncAt < 300 || Math.abs(fwd.currentTime - t) < 0.3) return;
      fwd.fastSeek ? fwd.fastSeek(t) : (fwd.currentTime = t);
      fwdSyncAt = now;
    };
    const bgSyncRev = (t, now) => {
      if (now - revSyncAt < 300 || Math.abs(rev.currentTime - t) < 0.3) return;
      rev.fastSeek ? rev.fastSeek(t) : (rev.currentTime = t);
      revSyncAt = now;
    };

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      if (!duration) return;

      const dt = Math.max((now - prevT) / 1000, 0.001);
      prevT = now;
      const scrollY = window.scrollY;
      vel = vel * 0.82 + ((scrollY - prevY) / dt) * 0.18;
      prevY = scrollY;

      const progress = videoEndScroll > 0 ? Math.min(1, Math.max(0, scrollY / videoEndScroll)) : 0;
      const tgt = progress * duration;
      const revTgt = duration - tgt;
      const absVel = Math.abs(vel);
      const atStart = tgt <= EDGE;
      const atEnd = progress >= 1;

      if (atEnd) {
        if (!fwd.paused) fwd.pause();
        if (!rev.paused) rev.pause();
        show(fwd);
        frozenSnap = null;
        return;
      }

      if (absVel < FREEZE_VEL || atStart) {
        if (!fwd.paused) fwd.pause();
        if (!rev.paused) rev.pause();
        show(fwd);
        if (frozenSnap === null) {
          frozenSnap = atStart ? 0 : tgt;
          seekFwd(frozenSnap);
        }
        return;
      }
      frozenSnap = null;

      if (absVel < PLAY_VEL) {
        if (!fwd.paused) fwd.pause();
        if (!rev.paused) rev.pause();
        if (vel > 0) {
          if (tgt > fwd.currentTime + 0.033) seekFwd(tgt);
          show(fwd);
          bgSyncRev(revTgt, now);
        } else {
          if (revTgt > rev.currentTime + 0.033) seekRev(revTgt, true);
          show(rev);
          bgSyncFwd(tgt, now);
        }
        return;
      }

      const invM = duration / Math.max(1, videoEndScroll);
      if (vel > 0) {
        const rate = Math.min(8, Math.max(0.25, vel * invM));
        if (Math.abs(fwd.playbackRate - rate) > 0.05) fwd.playbackRate = rate;
        if (Math.abs(fwd.currentTime - tgt) > 1.5) fwd.currentTime = tgt;
        if (fwd.paused) fwd.play().catch(() => {});
        if (!rev.paused) rev.pause();
        show(fwd);
        bgSyncRev(revTgt, now);
      } else {
        const rate = Math.min(8, Math.max(0.25, absVel * invM));
        if (Math.abs(rev.playbackRate - rate) > 0.05) rev.playbackRate = rate;
        if (Math.abs(rev.currentTime - revTgt) > 1.5) rev.currentTime = revTgt;
        if (rev.paused) rev.play().catch(() => {});
        if (!fwd.paused) fwd.pause();
        show(rev);
        bgSyncFwd(tgt, now);
      }
    };

    const onFwdEnded = () => {
      fwd.pause();
      fwd.currentTime = duration;
    };
    const onRevEnded = () => {
      rev.pause();
      rev.currentTime = duration;
    };
    fwd.addEventListener("ended", onFwdEnded);
    rev.addEventListener("ended", onRevEnded);

    const setup = () => {
      duration = fwd.duration;
      fwd.currentTime = 0;
      rev.currentTime = duration;
      raf = requestAnimationFrame(frame);
      setTimeout(() => {
        rev.play().then(() => {
          rev.pause();
          rev.currentTime = duration;
        }).catch(() => {});
      }, 2500);
    };

    if (fwd.readyState >= 1) setup();
    else fwd.addEventListener("loadedmetadata", setup, { once: true });

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", calcVideoEnd);
      fwd.removeEventListener("seeked", flushFwd);
      rev.removeEventListener("seeked", flushRev);
      fwd.removeEventListener("ended", onFwdEnded);
      rev.removeEventListener("ended", onRevEnded);
    };
  }, [isMobile, mounted]);

  useEffect(() => {
    if (!mounted || !isMobile) return;

    const TRANSITION_ZONE = 0.35;
    const getIndex = () => {
      const scrollY = window.scrollY;
      const vh = window.innerHeight;
      for (let i = SECTION_IMAGES.length - 1; i >= 1; i--) {
        const el = document.getElementById(SECTION_IMAGES[i].id);
        if (el && scrollY + vh * 0.5 >= el.offsetTop) return i;
      }
      return 0;
    };

    const getProgress = (idx) => {
      const nextIdx = idx + 1;
      if (nextIdx >= SECTION_IMAGES.length) return 0;
      const nextEl = document.getElementById(SECTION_IMAGES[nextIdx].id);
      if (!nextEl) return 0;
      const zone = Math.max(1, nextEl.offsetHeight * TRANSITION_ZONE);
      const rel = window.scrollY + window.innerHeight * 0.5 - (nextEl.offsetTop - zone);
      return Math.max(0, Math.min(1, rel / zone));
    };

    let rafId = null;
    let lastIdx = -1;
    let lastProg = -1;

    const frame = () => {
      rafId = requestAnimationFrame(frame);
      const idx = getIndex();
      const prog = getProgress(idx);
      if (idx === lastIdx && Math.abs(prog - lastProg) < 0.001) return;
      lastIdx = idx;
      lastProg = prog;

      const layers = mobileLayersRef.current;
      if (!layers.length) return;
      const curLayer = layers[idx];
      const nxtLayer = layers[idx + 1];
      const lazyLoad = (l) => {
        if (l && !l.style.backgroundImage && l.dataset.bg) {
          l.style.backgroundImage = `url(${l.dataset.bg})`;
        }
      };
      if (curLayer) lazyLoad(curLayer);
      if (nxtLayer) lazyLoad(nxtLayer);

      layers.forEach((l, i) => {
        if (!l) return;
        if (i === idx) {
          l.style.transform = `translateY(${-(prog * 8)}%)`;
          l.style.opacity = `${1 - prog * 0.6}`;
          l.style.zIndex = "1";
        } else if (i === idx + 1 && nxtLayer) {
          l.style.transform = `translateY(${(1 - prog) * 100}%)`;
          l.style.opacity = `${0.4 + prog * 0.6}`;
          l.style.zIndex = "2";
        } else if (i < idx) {
          l.style.transform = "translateY(-8%)";
          l.style.opacity = "0";
          l.style.zIndex = "0";
        } else {
          l.style.transform = "translateY(100%)";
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
  const sty = { willChange: "transform", transform: "translateZ(0)" };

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
              transform: i === 0 ? "translateY(0%)" : "translateY(100%)",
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
        preload="none"
        aria-hidden="true"
        suppressHydrationWarning
      />
      <div className="absolute inset-0 bg-black/30" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/15 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-black/30" />
    </div>
  );
}
