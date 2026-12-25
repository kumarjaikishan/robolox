import { Github, Globe, Heart, Linkedin } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="neu-footer mt-auto">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-4 text-xs neu-text-secondary sm:flex-row sm:px-6">
        <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
          <p className="font-medium">© {year} Doz Playz • Live Code Drops</p>
          <span className="neu-text-muted">•</span>
          <Link to="/terms" className="font-medium hover:text-rose-500 transition-colors">
            Terms &amp; Rules
          </Link>
          <span className="neu-text-muted">•</span>
          <Link to="/privacy" className="font-medium hover:text-rose-500 transition-colors">
            Privacy Policy
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            Made with{' '}
            <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" /> by{' '}
            <span className="font-semibold neu-text-primary">Jai Kishan</span>
          </span>

          <div className="flex items-center gap-2">
            <a
              href="https://github.com/kumarjaikishan"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              title="GitHub"
              className="neu-btn rounded-md p-1.5 neu-text-secondary hover:text-rose-500"
            >
              <Github className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://www.linkedin.com/in/dev-kishan/"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              title="LinkedIn"
              className="neu-btn rounded-md p-1.5 neu-text-secondary hover:text-rose-500"
            >
              <Linkedin className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://portfolio.battlefiesta.in/"
              target="_blank"
              rel="noreferrer"
              aria-label="Portfolio"
              title="Portfolio"
              className="neu-btn rounded-md p-1.5 neu-text-secondary hover:text-rose-500"
            >
              <Globe className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
