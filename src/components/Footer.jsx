import { ArrowUp } from "lucide-react";
import { site } from "../site.config";

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-line bg-void/80 py-8">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 label-mono text-dim">
        <p>
          © {new Date().getFullYear()} {site.name}
        </p>
        <p>React · three.js · GSAP — the search is BM25, in your browser</p>
        <a href="#top" className="inline-flex items-center gap-2 transition-colors hover:text-fg">
          <ArrowUp size={13} />
          Back to input
        </a>
      </div>
    </footer>
  );
}
