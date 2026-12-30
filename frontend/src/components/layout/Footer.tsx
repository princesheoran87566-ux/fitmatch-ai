import Link from 'next/link';
import { Sparkles } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-20 border-t border-ink/[0.08] bg-surface/50">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-10 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink text-ivory">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-semibold text-ink">FitMatch AI</p>
            <p className="text-xs text-muted">Find Your Perfect Fit.</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted">
          <Link href="/catalog" className="hover:text-ink">Catalog</Link>
          <Link href="/scan" className="hover:text-ink">Body Scan</Link>
          <Link href="/compare" className="hover:text-ink">Brand Compare</Link>
          <Link href="/assistant" className="hover:text-ink">AI Stylist</Link>
          <Link href="/pricing" className="hover:text-ink">Pricing</Link>
          <Link href="/admin" className="hover:text-ink">Admin</Link>
        </div>
        <p className="text-xs text-muted/80">© {new Date().getFullYear()} FitMatch AI. Crafted for precision fit.</p>
      </div>
    </footer>
  );
}
