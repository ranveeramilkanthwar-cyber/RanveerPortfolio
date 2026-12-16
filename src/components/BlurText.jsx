"use client";
import { useEffect, useMemo, useRef, useState } from "react";

export default function BlurText({
  text = "",
  delay = 28,
  className = "",
  animateOnMount = false,
}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(animateOnMount);

  const tokens = useMemo(() => {
    let italic = false;
    return text.split(" ").map((raw) => {
      let curItalic = italic;
      let word = raw;
      let suffix = "";
      if (word.startsWith("*")) {
        word = word.slice(1);
        italic = true;
        curItalic = true;
      }
      const m = word.match(/^(.*?)\*([.,\/#!$%\^&\*;:{}=\-_`~()]*)$/);
      if (m) {
        word = m[1];
        suffix = m[2];
        italic = false;
      }
      return { word, suffix, italic: curItalic };
    });
  }, [text]);

  useEffect(() => {
    if (animateOnMount) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [animateOnMount]);

  return (
    <p ref={ref} className={className}>
      {tokens.map((t, i) => (
        <span
          key={i}
          className="inline-block transition-all duration-500 ease-out"
          style={{
            transitionDelay: `${i * delay}ms`,
            opacity: visible ? 1 : 0,
            filter: visible ? "blur(0px)" : "blur(8px)",
            transform: visible ? "translateY(0px)" : "translateY(14px)",
          }}
        >
          {t.italic ? <span className="font-serif italic text-white">{t.word}</span> : t.word}
          {t.suffix}&nbsp;
        </span>
      ))}
    </p>
  );
}
