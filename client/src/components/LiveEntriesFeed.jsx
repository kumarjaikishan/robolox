import { Clock, Hash, Wifi, WifiOff } from 'lucide-react';
import { formatTimestampWithSeconds } from '../lib/formatters';
import { EmptyState } from './ui/EmptyState';

export function LiveEntriesFeed({ slot, connected = false, typingUsers = [] }) {
  const entries = slot?.entries || [];
  const visibleTypers = typingUsers.slice(0, 5);
  const extraTypersCount = Math.max(0, typingUsers.length - 5);

  return (
    <section className="neu-card relative overflow-hidden rounded-xl">
      <div className="neu-divider-b flex items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-base font-bold tracking-tight neu-text-primary">
              Live Registered Entries
            </h3>
            {slot?.title && (
              <span className="neu-badge rounded-lg px-2 py-0.5 text-[11px] font-medium">
                {slot.title}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs neu-text-secondary">
            Updates automatically in real time with exact second timestamps
          </p>
        </div>
        <span
          title={connected ? 'Real-time connection active' : 'Disconnected — reconnecting'}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wider uppercase transition-colors ${
            connected ? 'neu-badge-yes' : 'neu-badge-no'
          }`}
        >
          {connected ? (
            <>
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <Wifi className="h-3.5 w-3.5" />
              <span>Live</span>
            </>
          ) : (
            <>
              <WifiOff className="h-3.5 w-3.5" />
              <span>Offline</span>
            </>
          )}
        </span>
      </div>

      {entries.length === 0 ? (
        <div className="p-4 sm:p-5">
          <EmptyState
            icon={Clock}
            title="Waiting for the first valid code"
            description={
              slot
                ? `First ${slot.maxSlots} viewers who paste the correct code will appear here immediately.`
                : 'Once a drop starts, live entries will stream here.'
            }
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="neu-inset-xs text-[11px] font-semibold uppercase tracking-wider neu-text-muted">
              <tr>
                <th className="px-3 py-2.5 w-14 sm:px-4 sm:w-16">
                  <span className="inline-flex items-center gap-1">
                    <Hash className="h-3 w-3" />
                    Serial
                  </span>
                </th>
                <th className="px-3 py-2.5 sm:px-4">Viewer Name</th>
                <th className="px-3 py-2.5 hidden sm:table-cell sm:px-4">Contact</th>
                <th className="px-3 py-2.5 text-right whitespace-nowrap sm:px-4">Time (HH:MM:SS)</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr
                  key={entry._id || entry.serialNumber}
                  className="neu-table-row"
                >
                  <td className="px-3 py-2.5 font-mono font-semibold tabular-nums neu-text-no sm:px-4">
                    #{entry.serialNumber}
                  </td>
                  <td className="px-3 py-2.5 font-semibold neu-text-primary sm:px-4">
                    {entry.name}
                  </td>
                  <td className="px-3 py-2.5 font-mono neu-text-secondary hidden sm:table-cell sm:px-4">
                    {entry.maskedContact || entry.maskedEmail || entry.discordId || '—'}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono font-medium tabular-nums whitespace-nowrap neu-text-yes sm:px-4">
                    {formatTimestampWithSeconds(entry.registeredAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {visibleTypers.length > 0 && (
        <div className="neu-divider-t space-y-1.5 px-4 py-2.5 text-xs sm:px-5">
          {visibleTypers.map((name, idx) => (
            <div key={`${name}-${idx}`} className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 shrink-0">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-bounce [animation-delay:-0.2s]" />
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-bounce [animation-delay:-0.1s]" />
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-bounce" />
              </span>
              <span className="truncate neu-text-secondary">
                <span className="font-display font-bold neu-text-amber">{name}</span>{' '}
                is typing a code...
              </span>
            </div>
          ))}
          {extraTypersCount > 0 && (
            <p className="pl-6 font-mono text-[11px] font-semibold neu-text-no">
              + {extraTypersCount} more typing...
            </p>
          )}
        </div>
      )}
    </section>
  );
}
