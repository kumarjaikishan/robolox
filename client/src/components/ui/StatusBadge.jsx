export function StatusBadge({ status, label }) {
  const variants = {
    open: 'neu-badge-yes',
    scheduled: 'neu-badge-amber',
    locked: 'neu-badge-amber',
    full: 'neu-badge-no',
    closed: 'neu-badge',
    announced: 'neu-badge-amber',
    live: 'neu-badge-yes',
  };

  const style = variants[status] || variants.closed;
  const text = label || String(status || '').toUpperCase();

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase ${
        status === 'open' ? 'animate-badge-breathe' : ''
      } ${style}`}
    >
      {(status === 'open' || status === 'live') && (
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
      )}
      {text}
    </span>
  );
}
