import { Trophy } from 'lucide-react';
import { formatTimestampWithSeconds } from '../lib/formatters';
import { StatusBadge } from './ui/StatusBadge';

export function WinnerAnnouncementBanner({ slot }) {
  if (!slot || !slot.winnersAnnounced || !slot.entries?.length) {
    return null;
  }

  return (
    <section className="rounded-lg border border-amber-500/40 bg-amber-500/5 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/20 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-md border border-amber-500/30 bg-amber-500/10 text-amber-400">
            <Trophy className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-amber-200">
              Official Winners Announced — {slot.title}
            </h2>
            <p className="text-xs text-amber-300/80">
              First {slot.maxSlots} verified viewers • Announced at{' '}
              <span className="font-mono tabular-nums">
                {formatTimestampWithSeconds(slot.announcedAt)}
              </span>
            </p>
          </div>
        </div>
        <StatusBadge status="announced" label="Winners Confirmed" />
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {slot.entries.map((winner) => (
          <div
            key={winner._id || winner.serialNumber}
            className="flex items-center justify-between rounded-md border border-zinc-800 bg-[#111113] px-3 py-2.5"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-semibold tabular-nums text-amber-400">
                  #{winner.serialNumber}
                </span>
                <span className="truncate text-xs font-semibold text-zinc-100">
                  {winner.name}
                </span>
              </div>
              <p className="mt-0.5 truncate font-mono text-[11px] text-zinc-400">
                {winner.maskedEmail}
              </p>
            </div>
            <span className="ml-2 shrink-0 font-mono text-[11px] tabular-nums text-emerald-400">
              {formatTimestampWithSeconds(winner.registeredAt)}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
