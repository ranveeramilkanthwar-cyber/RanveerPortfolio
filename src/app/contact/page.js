"use client";
import PortfolioShell from "@/components/PortfolioShell";

const CONTACTS = [
  {
    title: "Email",
    label: "ranveeramilkanthwar@gmail.com",
    href: "mailto:ranveeramilkanthwar@gmail.com",
    desc: "Direct inbox for collaborations, software engineering roles, and custom builds.",
  },
  {
    title: "GitHub Repositories",
    label: "ranveeramilkanthwar-cyber",
    href: "https://github.com/ranveeramilkanthwar-cyber?tab=repositories&sort=created",
    desc: "Full catalog of 60+ open-source repositories sorted newest to oldest.",
  },
  {
    title: "3D WebGL Arena",
    label: "Gargoyle's Keep (3d-battel)",
    href: "https://3d-battel.vercel.app",
    desc: "Playable Three.js 3D gothic tower defense deployed live on Vercel.",
  },
  {
    title: "Interactive Camera Arcade",
    label: "Kinetic Drop",
    href: "https://ranveeramilkanthwar-cyber.github.io/kinetic-drop-camera-game/",
    desc: "Real-time MediaPipe HandLandmarker pinch-line physics game in browser.",
  },
];

export default function ContactPage() {
  return (
    <PortfolioShell>
      <div id="contact-section" className="max-w-5xl mx-auto px-5 sm:px-10 md:px-16 pt-28 pb-16">
        <section className="dev-glass p-7 sm:p-12">
          <span className="dev-pill px-3.5 py-1 text-[10px] font-mono uppercase tracking-widest text-[#ff6b1a] inline-block mb-3">
            DIRECT CHANNELS
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight mb-3">
            Get in <span className="ghost-orange">Touch</span>
          </h1>
          <p className="text-sm sm:text-base text-white/65 max-w-2xl mb-8">
            Reach out for AI engineering, Three.js interactive web apps, full-stack development, or embedded Arduino systems.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {CONTACTS.map((c) => (
              <a
                key={c.title}
                href={c.href}
                target={c.href.startsWith("mailto:") ? undefined : "_blank"}
                rel={c.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                className="dev-glass dev-card-hover p-6 block"
              >
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#ff6b1a]">{c.title}</span>
                <h2 className="text-xl font-extrabold text-white mt-1.5">{c.label} ↗</h2>
                <p className="text-xs sm:text-sm text-white/60 mt-2 leading-relaxed">{c.desc}</p>
              </a>
            ))}
          </div>
        </section>
      </div>
    </PortfolioShell>
  );
}
