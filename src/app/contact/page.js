"use client";
import PortfolioShell from "@/components/PortfolioShell";

const CONTACTS = [
  {
    title: "Email",
    label: "ranveeramilkanthwar@gmail.com",
    href: "mailto:ranveeramilkanthwar@gmail.com",
    desc: "Direct inbox for collaborations, freelance builds, and project inquiries.",
    tint: "from-rose-50 to-pink-50",
  },
  {
    title: "GitHub",
    label: "ranveeramilkanthwar-cyber",
    href: "https://github.com/ranveeramilkanthwar-cyber",
    desc: "Explore all open-source repositories, commits, and newest releases.",
    tint: "from-indigo-50 to-sky-50",
  },
  {
    title: "Contribution Arcade",
    label: "Brick Breaker Live",
    href: "https://ranveeramilkanthwar-cyber.github.io/ranveeramilkanthwar-cyber/",
    desc: "Play my daily GitHub streak graph as an interactive Brick Breaker game.",
    tint: "from-emerald-50 to-teal-50",
  },
  {
    title: "SheetFlow Pro",
    label: "Live Finance PWA",
    href: "https://ranveeramilkanthwar-cyber.github.io/sheetflow-pro/",
    desc: "Offline-first personal finance app with live spreadsheet sync.",
    tint: "from-amber-50 to-orange-50",
  },
];

export default function ContactPage() {
  return (
    <PortfolioShell>
      <section className="clay-card p-8 sm:p-12">
        <span className="clay-pill px-3.5 py-1 text-[11px] font-extrabold text-pink-600 inline-block mb-3">
          LET&apos;S CONNECT
        </span>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight mb-3">
          Get in <span className="gradient-title">Touch</span> ✨
        </h1>
        <p className="text-base text-slate-600 max-w-2xl mb-8">
          Want to collaborate on AI tools, 3D browser games, web apps, or Arduino hardware projects? Reach out directly below.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {CONTACTS.map((c) => (
            <a
              key={c.title}
              href={c.href}
              target={c.href.startsWith("mailto:") ? undefined : "_blank"}
              rel={c.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
              className={`clay-card clay-card-hover p-6 bg-gradient-to-br ${c.tint} block`}
            >
              <span className="text-xs font-extrabold uppercase text-indigo-600">{c.title}</span>
              <h2 className="text-xl font-black text-slate-900 mt-1">{c.label} ↗</h2>
              <p className="text-sm text-slate-600 mt-2">{c.desc}</p>
            </a>
          ))}
        </div>
      </section>
    </PortfolioShell>
  );
}
