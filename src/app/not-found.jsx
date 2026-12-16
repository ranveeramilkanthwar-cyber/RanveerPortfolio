import Link from "next/link";
import PortfolioShell from "@/components/PortfolioShell";

export const metadata = {
  title: "404 — Page Not Found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <PortfolioShell>
      <div className="max-w-2xl mx-auto px-5 pt-32 pb-20">
        <section className="dev-glass p-10 sm:p-14 text-center">
          <span className="dev-pill px-4 py-1 text-[10px] font-mono uppercase tracking-widest text-[#ff6b1a] inline-block mb-4">
            404 · ROUTE NOT FOUND
          </span>
          <h1 className="text-5xl sm:text-7xl font-black text-white tracking-tight mb-4">
            Lost in <span className="ghost-orange">Orbit</span>
          </h1>
          <p className="text-white/60 text-sm sm:text-base mb-8">
            That route does not exist—return to the developer showcase or browse all repositories.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/" className="dev-btn-primary px-6 py-3 text-xs uppercase tracking-wider">
              Back to Overview
            </Link>
            <Link href="/projects" className="dev-btn-ghost px-6 py-3 text-xs uppercase tracking-wider">
              View All Projects
            </Link>
          </div>
        </section>
      </div>
    </PortfolioShell>
  );
}
