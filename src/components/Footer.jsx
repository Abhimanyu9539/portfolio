import { ArrowUp } from "lucide-react";
import { site } from "../site.config";

export default function Footer() {
  return (
    <footer className="relative border-t border-slate/25 py-10">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 text-sm text-haze">
        <p>
          © {new Date().getFullYear()} {site.name}
        </p>
        <p className="text-haze/70">
          Built with React, three.js and Tailwind. The search is BM25, running in your browser.
        </p>
        <a
          href="#top"
          className="inline-flex items-center gap-2 transition-colors hover:text-mist"
        >
          <ArrowUp size={15} />
          Back to top
        </a>
      </div>
    </footer>
  );
}
