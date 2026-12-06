export function StatusBadge({ status, label }) {
  const variants = {
    open: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
    scheduled: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
    locked: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
    full: 'border-rose-500/30 bg-rose-500/10 text-rose-400',
    closed:
      'border-zinc-300 bg-zinc-200/80 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800/70 dark:text-zinc-400',
    announced: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
    live: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
  };

  const style = variants[status] || variants.closed;
  const text = label || String(status || '').toUpperCase();

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium tracking-wider uppercase ${
        status === 'open' ? 'animate-badge-breathe' : ''
      } ${style}`}
    >
      {(status === 'open' || status === 'live') && (
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
      )}
      {text}
    </span>
  );
}
