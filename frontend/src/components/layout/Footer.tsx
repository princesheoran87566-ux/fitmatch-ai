import Link from 'next/link';
import { Sparkles } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-20 border-t border-white/[0.07] bg-canvas/90">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-10 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 ring-1 ring-primary/35">
            <Sparkles className="h-4 w-4 text-primary" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">FitMatch AI</p>
            <p className="text-xs text-white/45">Find Your Perfect Fit.</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-white/55">
          <Link href="/catalog" className="hover:text-white">Catalog</Link>
          <Link href="/scan" className="hover:text-white">Body Scan</Link>
          <Link href="/compare" className="hover:text-white">Brand Compare</Link>
          <Link href="/assistant" className="hover:text-white">AI Stylist</Link>
          <Link href="/pricing" className="hover:text-white">Pricing</Link>
          <Link href="/admin" className="hover:text-white">Admin</Link>
        </div>
        <p className="text-xs text-white/35">© {new Date().getFullYear()} FitMatch AI. Engineered for precision fit.</p>
      </div>
    </footer>
  );
}
