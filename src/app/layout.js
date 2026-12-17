import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const playfair = Playfair_Display({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const BASE = "https://ranveer-portfolio-mocha.vercel.app";

export const viewport = {
  themeColor: "#080808",
  width: "device-width",
  initialScale: 1,
};

export const metadata = {
  metadataBase: new URL(BASE),
  title: {
    default: "Ranveer Amilkanthwar — IT Student, Creative Developer, AI & 3D Engineer",
    template: "%s — Ranveer Amilkanthwar",
  },
  description:
    "Portfolio & IT Student Resume of Ranveer Amilkanthwar — engineering AI vision systems, Three.js 3D experiences, full-stack web applications, and Arduino IIoT dashboards.",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: BASE,
    siteName: "Ranveer Amilkanthwar",
    title: "Ranveer Amilkanthwar — Creative Developer, AI & 3D Engineer",
    description:
      "Explore interactive web apps, Three.js 3D experiences, computer vision pipelines, and hardware telemetry dashboards built by Ranveer.",
    images: [{ url: "/photo/hero.webp", width: 1200, height: 675, alt: "Ranveer Portfolio" }],
  },
  icons: {
    icon: [{ url: "/photo/favicon.png" }],
  },
  alternates: { canonical: BASE },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="antialiased bg-[#080808] text-white">
        <div className="grain-overlay" aria-hidden="true" />
        <div className="bottom-blur" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
