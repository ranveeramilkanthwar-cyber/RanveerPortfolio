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
  themeColor: "#eef4ff",
  width: "device-width",
  initialScale: 1,
};

export const metadata = {
  metadataBase: new URL(BASE),
  title: {
    default: "Ranveer Amilkanthwar — Creative Developer, AI & 3D Game Engineer",
    template: "%s — Ranveer Amilkanthwar",
  },
  description:
    "Developer portfolio of Ranveer Amilkanthwar — building lovable AI tools, WebGL 3D games, React/Next.js apps, and Arduino IIoT hardware with live dashboards.",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: BASE,
    siteName: "Ranveer Amilkanthwar Portfolio",
    title: "Ranveer Amilkanthwar — Creative Developer, AI & 3D Game Engineer",
    description:
      "Explore Ranveer's newest GitHub builds, interactive dashboards, 3D browser games, AI computer vision apps, and Arduino IoT projects.",
    images: [{ url: "/previews/brick-breaker-arcade.png", width: 1200, height: 760, alt: "Ranveer Portfolio Preview" }],
  },
  icons: {
    icon: [{ url: "/favicon.ico" }],
  },
  alternates: { canonical: BASE },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="antialiased selection:bg-indigo-200 selection:text-indigo-950">
        {children}
      </body>
    </html>
  );
}
