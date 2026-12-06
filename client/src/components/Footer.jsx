import { Github, Globe, Heart, Linkedin } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-zinc-800/80 bg-[#09090b]">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-4 text-xs text-zinc-400 sm:flex-row sm:px-6">
        <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
          <p>© {year} Doz Playz • Live Code Drops</p>
          <span className="text-zinc-600">•</span>
          <Link to="/terms" className="hover:text-rose-400 transition-colors">
            Terms &amp; Rules
          </Link>
          <span className="text-zinc-600">•</span>
          <Link to="/privacy" className="hover:text-rose-400 transition-colors">
            Privacy Policy
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            Made with{' '}
            <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" /> by{' '}
            <span className="font-semibold text-zinc-200">Jai Kishan</span>
          </span>

          <span className="h-3 w-px bg-zinc-800" />

          <div className="flex items-center gap-2">
            <a
              href="https://github.com/kumarjaikishan"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              title="GitHub"
              className="rounded p-1 text-zinc-400 transition-colors hover:bg-zinc-900 hover:text-zinc-100"
            >
              <Github className="h-4 w-4" />
            </a>
            <a
              href="https://www.linkedin.com/in/dev-kishan/"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              title="LinkedIn"
              className="rounded p-1 text-zinc-400 transition-colors hover:bg-zinc-900 hover:text-zinc-100"
            >
              <Linkedin className="h-4 w-4" />
            </a>
            <a
              href="https://portfolio.battlefiesta.in/"
              target="_blank"
              rel="noreferrer"
              aria-label="Portfolio"
              title="Portfolio"
              className="rounded p-1 text-zinc-400 transition-colors hover:bg-zinc-900 hover:text-zinc-100"
            >
              <Globe className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
