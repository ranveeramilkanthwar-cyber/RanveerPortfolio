"use client";
import { useState } from "react";
import PortfolioShell from "@/components/PortfolioShell";

const PLAIN_ATS_RESUME = `RANVEER AMILKANTHWAR
Software Engineer | Full-Stack Web, Applied AI/Vision & Systems Developer
India | ranveeramilkanthwar@gmail.com | https://ranveer-portfolio-mocha.vercel.app | https://github.com/ranveeramilkanthwar-cyber

PROFESSIONAL SUMMARY
Information Technology undergraduate experienced in designing and shipping full-stack web applications (Next.js, React, TypeScript), Windows native desktop and HID system utilities (C#/.NET, Win32, DirectML), real-time computer vision pipelines (Python, OpenVINO, YOLOv11, MediaPipe), and microcontroller hardware telemetry interfaces (C++/Arduino, Web Serial API).

TECHNICAL SKILLS
Languages: JavaScript (ES6+), TypeScript, Python, C#, C / C++, Kotlin, HTML5, CSS3
Web & Frontend: Next.js, React, Three.js, Tailwind CSS, Vite, Web Serial API, REST APIs
Systems, AI & Vision: .NET Framework / WPF, Win32 Raw Input / HID, WASAPI, DirectML, OpenVINO, YOLOv11, MediaPipe, OpenCV
Hardware & DevOps: Arduino Uno (ATmega328P), Git, GitHub Actions CI/CD, Vercel, GitHub Pages

ENGINEERING PROJECTS

BrinkPad — Windows Precision Touchpad Hardware Controller | C#, WPF, Win32 HID, WASAPI, AES-256
- Built a portable Windows 10/11 system tray controller ingesting low-level Precision Touchpad HID reports (0x0D/0x05) to map outer trackpad edges and corners to system hardware actions without interrupting normal cursor motion.
- Implemented active Core Audio WASAPI endpoint tracking, WMI + external monitor DDC/CI brightness control, Windows SMTC 10-second timeline seeking, AES-256-CBC + HMAC-SHA256 encrypted configuration backups, and automated CI unit tests.

Invisible Meeting Cam — DirectML Real-Time Virtual Camera | JavaScript, Python, DirectML, Web Dashboard
- Engineered a real-time pinch-to-vanish virtual camera application using DirectML GPU/NPU acceleration compatible with Zoom, Google Meet, Microsoft Teams, and Windows Camera.
- Published an interactive browser companion dashboard on GitHub Pages to inspect vision pipeline states and hardware controls.

Cyber-Hub Offline AI People Tracker & IoT Automation | Python, YOLOv11, MediaPipe, Arduino Uno
- Developed an offline computer-vision people tracking and gesture automation system combining YOLOv11 person detection with MediaPipe hand landmarks and serial control over Arduino Uno hardware.
- Deployed a live telemetry dashboard to monitor detection counts, gesture triggers, and dual-LED hardware outputs.

Arduino Smart Traffic & Automatic Street Light Systems | C++ (Arduino Uno), Web Serial API, HTML/CSS/JS
- Programmed deterministic 5-phase traffic signal timing and resistorless LDR/PWM street-light firmware on Arduino Uno (ATmega328P).
- Built browser-based Web Serial telemetry dashboards with real-time state visualization and wiring documentation.

LetterStencil Studio & Interactive Web Applications | TypeScript, React, Three.js, Vite
- Shipped live browser utilities and 3D WebGL experiences including a photo-to-color-matched vector SVG/PNG stencil converter, an offline-first personal finance tracker (SheetFlow Pro), and a Three.js 3D arena (3D Battel).

EDUCATION
Bachelor of Technology / Engineering (B.Tech / B.E.) in Information Technology — India (Pursuing)
Relevant Coursework: Data Structures and Algorithms, Object-Oriented Programming, Operating Systems, Database Management Systems, Computer Networks, Software Engineering, Computer Vision, Embedded Systems.`;

const SKILLS = [
  {
    category: "Languages",
    values: "JavaScript (ES6+), TypeScript, Python, C#, C / C++, Kotlin, HTML5, CSS3",
  },
  {
    category: "Web & Frontend",
    values: "Next.js, React, Three.js, Tailwind CSS, Vite, Web Serial API, REST APIs",
  },
  {
    category: "Systems, AI & Vision",
    values: ".NET Framework / WPF, Win32 Raw Input / HID, WASAPI, DirectML, OpenVINO, YOLOv11, MediaPipe, OpenCV",
  },
  {
    category: "Hardware & DevOps",
    values: "Arduino Uno (ATmega328P), Git, GitHub Actions CI/CD, Vercel, GitHub Pages",
  },
];

const PROJECTS = [
  {
    title: "BrinkPad — Windows Precision Touchpad Hardware Controller",
    stack: "C#, WPF, Win32 HID, WASAPI, DDC/CI, AES-256",
    linkLabel: "Source",
    linkHref: "https://github.com/ranveeramilkanthwar-cyber/brinkpad-windows-touchpad",
    bullets: [
      "Built a portable Windows 10/11 system tray controller reading low-level Precision Touchpad HID reports (0x0D/0x05) to map outer trackpad edges and corners to system controls without interrupting cursor motion.",
      "Implemented active WASAPI Core Audio endpoint tracking, WMI + external monitor DDC/CI brightness control, Windows SMTC 10-second timeline seeking, AES-256-CBC + HMAC-SHA256 encrypted backups, and 18 automated unit tests.",
    ],
  },
  {
    title: "Invisible Meeting Cam — DirectML Real-Time Virtual Camera",
    stack: "JavaScript, Python, DirectML GPU/NPU, Web Dashboard",
    linkLabel: "Live App",
    linkHref: "https://ranveeramilkanthwar-cyber.github.io/invisible-meeting-cam/",
    bullets: [
      "Engineered a real-time pinch-to-vanish virtual camera pipeline accelerated with DirectML GPU/NPU execution for Zoom, Google Meet, Microsoft Teams, and Windows Camera.",
      "Published an interactive browser companion dashboard on GitHub Pages for live pipeline control and hardware state verification.",
    ],
  },
  {
    title: "Cyber-Hub Offline AI People Tracker & IoT Automation",
    stack: "Python, YOLOv11, MediaPipe, Arduino Uno",
    linkLabel: "Live App",
    linkHref: "https://ranveeramilkanthwar-cyber.github.io/ppl-tracker-iot/",
    bullets: [
      "Developed an offline computer-vision tracking and gesture automation system combining YOLOv11 person detection with MediaPipe hand landmarks and serial actuation over Arduino Uno.",
      "Deployed a live web telemetry interface to visualize detection metrics, gesture triggers, and dual-LED hardware outputs.",
    ],
  },
  {
    title: "Arduino Smart Traffic & Automatic Street Light Systems",
    stack: "C++ (Arduino Uno), Web Serial API, HTML, CSS, JavaScript",
    linkLabel: "Live App",
    linkHref: "https://ranveeramilkanthwar-cyber.github.io/arduino-traffic-light/",
    bullets: [
      "Programmed deterministic 5-phase traffic signal state timing and resistorless LDR/PWM street-light firmware on Arduino Uno (ATmega328P).",
      "Built live browser-based Web Serial telemetry dashboards with real-time state monitoring and circuit schematics.",
    ],
  },
  {
    title: "LetterStencil Studio & Interactive Web Applications",
    stack: "TypeScript, React, Next.js, Three.js, Vite",
    linkLabel: "Live App",
    linkHref: "https://ranveeramilkanthwar-cyber.github.io/photo-to-word-full-stencil-image/",
    bullets: [
      "Shipped live browser applications including a photo-to-color-matched vector SVG/PNG stencil converter, an offline-first personal finance app (SheetFlow Pro), and a Three.js 3D arena (3D Battel).",
    ],
  },
];

export default function ResumePage() {
  const [copied, setCopied] = useState(false);

  async function copyAtsText() {
    try {
      await navigator.clipboard.writeText(PLAIN_ATS_RESUME);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {}
  }

  return (
    <PortfolioShell>
      <div className="max-w-4xl mx-auto px-4 sm:px-8 pt-28 pb-20 print:p-0 print:max-w-none">
        {/* Action bar (hidden in Print / PDF export) */}
        <div className="print:hidden flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <p className="text-xs font-mono uppercase tracking-widest text-white/70">
              ATS-Friendly Technical Resume
            </p>
            <p className="text-xs text-white/50 mt-0.5">
              Single-column plain layout optimized for technical Applicant Tracking Systems and PDF print.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={copyAtsText}
              className="dev-btn-ghost px-4 py-2 text-xs"
            >
              {copied ? "Copied Plain Text" : "Copy ATS Text"}
            </button>
            <a
              href="/Ranveer_Amilkanthwar_ATS_Resume.txt"
              download="Ranveer_Amilkanthwar_ATS_Resume.txt"
              className="dev-btn-ghost px-4 py-2 text-xs"
            >
              Download .TXT
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="dev-btn-primary px-5 py-2 text-xs uppercase tracking-wider"
            >
              Print / Save PDF
            </button>
          </div>
        </div>

        {/* Clean Single-Column White-Paper ATS Resume */}
        <article className="resume-sheet bg-white text-[#111827] rounded-md shadow-xl p-7 sm:p-11 print:shadow-none print:rounded-none print:p-0 space-y-5 font-sans leading-relaxed">
          {/* Header */}
          <header className="border-b-2 border-[#111827] pb-3.5">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
              RANVEER AMILKANTHWAR
            </h1>
            <p className="text-sm font-semibold text-[#1f2937] mt-0.5">
              Software Engineer | Full-Stack Web, Applied AI/Vision &amp; Windows/IoT Systems
            </p>
            <p className="text-xs text-[#374151] mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
              <span>India</span>
              <span>|</span>
              <a href="mailto:ranveeramilkanthwar@gmail.com" className="underline">
                ranveeramilkanthwar@gmail.com
              </a>
              <span>|</span>
              <a
                href="https://ranveer-portfolio-mocha.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                ranveer-portfolio-mocha.vercel.app
              </a>
              <span>|</span>
              <a
                href="https://github.com/ranveeramilkanthwar-cyber"
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                github.com/ranveeramilkanthwar-cyber
              </a>
            </p>
          </header>

          {/* Professional Summary */}
          <section className="space-y-1.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#111827] border-b border-[#d1d5db] pb-1">
              Professional Summary
            </h2>
            <p className="text-[13px] text-[#1f2937]">
              Information Technology undergraduate experienced in building full-stack web applications (Next.js, React, TypeScript), Windows native desktop and HID system utilities (C#/.NET, Win32, DirectML), real-time computer vision pipelines (Python, OpenVINO, YOLOv11, MediaPipe), and microcontroller hardware telemetry interfaces (C++/Arduino, Web Serial API).
            </p>
          </section>

          {/* Technical Skills */}
          <section className="space-y-1.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#111827] border-b border-[#d1d5db] pb-1">
              Technical Skills
            </h2>
            <ul className="space-y-1 text-[13px] text-[#1f2937]">
              {SKILLS.map((s) => (
                <li key={s.category}>
                  <span className="font-semibold text-[#111827]">{s.category}:</span> {s.values}
                </li>
              ))}
            </ul>
          </section>

          {/* Engineering Projects */}
          <section className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#111827] border-b border-[#d1d5db] pb-1">
              Engineering Projects
            </h2>
            {PROJECTS.map((proj) => (
              <div key={proj.title} className="space-y-1">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                  <h3 className="text-[13.5px] font-bold text-[#111827]">
                    {proj.title}
                  </h3>
                  <div className="text-xs text-[#374151] shrink-0">
                    <span>{proj.stack}</span>
                    {" | "}
                    <a
                      href={proj.linkHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline font-medium"
                    >
                      {proj.linkLabel}
                    </a>
                  </div>
                </div>
                <ul className="list-disc pl-5 space-y-0.5 text-[12.5px] text-[#1f2937]">
                  {proj.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>

          {/* Education */}
          <section className="space-y-1.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#111827] border-b border-[#d1d5db] pb-1">
              Education
            </h2>
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 text-[13px]">
              <div>
                <span className="font-bold text-[#111827]">
                  Bachelor of Technology / Engineering (B.Tech / B.E.) in Information Technology
                </span>
              </div>
              <span className="text-xs text-[#374151] shrink-0">India | Pursuing</span>
            </div>
            <p className="text-[12.5px] text-[#1f2937]">
              <span className="font-semibold text-[#111827]">Relevant Coursework:</span> Data Structures and Algorithms, Object-Oriented Programming, Operating Systems, Database Management Systems, Computer Networks, Software Engineering, Computer Vision, Embedded Systems.
            </p>
          </section>
        </article>
      </div>
    </PortfolioShell>
  );
}
