import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

export function Modal({ open, onClose, title, subtitle, maxWidth = 'max-w-3xl', children }) {
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };

    document.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="fixed inset-0 bg-slate-900/35 dark:bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div
        className={`animate-modal-in relative z-10 flex max-h-[88vh] w-full flex-col overflow-hidden rounded-lg border border-zinc-800 bg-[#0d0d10] text-zinc-100 shadow-lg ${maxWidth}`}
      >
        {/* Top gaming crimson accent line */}
        <div className="h-[2px] w-full bg-gradient-to-r from-rose-600 via-rose-500 to-zinc-800" />

        {/* Subtle HUD corner brackets */}
        <span className="pointer-events-none absolute top-[2px] left-0 h-3 w-3 border-t-2 border-l-2 border-rose-500/70" />
        <span className="pointer-events-none absolute right-0 bottom-0 h-3 w-3 border-r-2 border-b-2 border-rose-500/70" />

        <div className="flex items-start justify-between gap-4 border-b border-zinc-800/90 bg-zinc-950/70 px-5 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="h-2 w-0.5 rounded-full bg-rose-500" />
              {title && (
                <h2 className="text-base font-semibold tracking-tight text-zinc-100 truncate">
                  {title}
                </h2>
              )}
            </div>
            {subtitle && (
              <p className="mt-1 pl-2.5 text-xs text-zinc-400 truncate">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-md border border-zinc-800 bg-zinc-900 p-1.5 text-zinc-400 transition-colors hover:border-rose-500/40 hover:bg-zinc-800 hover:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-5">{children}</div>
      </div>
    </div>,
    document.body
  );
}
