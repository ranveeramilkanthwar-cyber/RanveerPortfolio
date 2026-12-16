import Link from "next/link";
import PortfolioShell from "@/components/PortfolioShell";

export const metadata = {
  title: "404 — Page Not Found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <PortfolioShell>
      <section className="clay-card p-10 sm:p-16 text-center max-w-2xl mx-auto">
        <span className="clay-pill px-4 py-1 text-xs font-extrabold text-pink-600 inline-block mb-4">
          404 · PAGE NOT FOUND
        </span>
        <h1 className="text-5xl sm:text-7xl font-black text-slate-900 tracking-tight mb-4">
          Lost in <span className="gradient-title">Space</span>
        </h1>
        <p className="text-slate-600 text-sm sm:text-base mb-8">
          That page doesn&apos;t exist—head back home or explore all latest GitHub builds.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/" className="clay-btn-primary px-6 py-3 text-xs font-extrabold">
            Back to Home
          </Link>
          <Link href="/projects" className="clay-btn-soft px-6 py-3 text-xs font-extrabold text-indigo-700">
            View All Projects
          </Link>
        </div>
      </section>
    </PortfolioShell>
  );
}
