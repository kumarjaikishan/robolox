import { Clock, Hash, Wifi, WifiOff } from 'lucide-react';
import { formatTimestampWithSeconds } from '../lib/formatters';
import { EmptyState } from './ui/EmptyState';

export function LiveEntriesFeed({ slot, connected = false, typingUsers = [] }) {
  const entries = slot?.entries || [];
  const visibleTypers = typingUsers.slice(0, 5);
  const extraTypersCount = Math.max(0, typingUsers.length - 5);

  return (
    <section className="relative overflow-hidden rounded-lg border border-zinc-800/90 bg-[#0d0d10]/90 backdrop-blur-xs">
      <div className="flex items-center justify-between border-b border-zinc-800/80 px-4 py-3 sm:px-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-base font-bold tracking-tight text-zinc-100">
              Live Registered Entries
            </h3>
            {slot?.title && (
              <span className="rounded-md border border-zinc-800 bg-zinc-900 px-2 py-0.5 text-[11px] font-medium text-zinc-300">
                {slot.title}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-zinc-400">
            Updates automatically in real time with exact second timestamps
          </p>
        </div>
        <span
          title={connected ? 'Real-time connection active' : 'Disconnected — reconnecting'}
          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium tracking-wider uppercase transition-colors ${
            connected
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
              : 'border-rose-500/30 bg-rose-500/10 text-rose-400'
          }`}
        >
          {connected ? (
            <>
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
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
            <thead className="border-b border-zinc-800/80 bg-zinc-950/60 text-[11px] font-medium uppercase tracking-wider text-zinc-400">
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
            <tbody className="divide-y divide-zinc-800/60">
              {entries.map((entry) => (
                <tr
                  key={entry._id || entry.serialNumber}
                  className="transition-colors hover:bg-zinc-900/50"
                >
                  <td className="px-3 py-2.5 font-mono font-semibold tabular-nums text-rose-400 sm:px-4">
                    #{entry.serialNumber}
                  </td>
                  <td className="px-3 py-2.5 font-medium text-zinc-100 sm:px-4">
                    {entry.name}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-zinc-400 hidden sm:table-cell sm:px-4">
                    {entry.maskedContact || entry.maskedEmail || entry.discordId || '—'}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums whitespace-nowrap text-emerald-400 sm:px-4">
                    {formatTimestampWithSeconds(entry.registeredAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {visibleTypers.length > 0 && (
        <div className="space-y-1.5 border-t border-zinc-800/80 bg-zinc-950/60 px-4 py-2.5 text-xs sm:px-5">
          {visibleTypers.map((name, idx) => (
            <div key={`${name}-${idx}`} className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 shrink-0">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-bounce [animation-delay:-0.2s]" />
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-bounce [animation-delay:-0.1s]" />
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-bounce" />
              </span>
              <span className="truncate text-zinc-400">
                <span className="font-display font-bold text-amber-300">{name}</span>{' '}
                is typing a code...
              </span>
            </div>
          ))}
          {extraTypersCount > 0 && (
            <p className="pl-6 font-mono text-[11px] font-medium text-rose-400">
              + {extraTypersCount} more typing...
            </p>
          )}
        </div>
      )}
    </section>
  );
}
