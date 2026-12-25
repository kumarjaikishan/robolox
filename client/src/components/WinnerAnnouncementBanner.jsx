import { Trophy } from 'lucide-react';
import { formatTimestampWithSeconds } from '../lib/formatters';
import { StatusBadge } from './ui/StatusBadge';

export function WinnerAnnouncementBanner({ slot }) {
  if (!slot || !slot.winnersAnnounced || !slot.entries?.length) {
    return null;
  }

  return (
    <section className="neu-card overflow-hidden rounded-xl p-4 sm:p-5">
      <div className="neu-inset-amber flex flex-wrap items-center justify-between gap-2 rounded-lg px-3.5 py-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="neu-icon-well flex h-9 w-9 shrink-0 items-center justify-center rounded-md neu-text-amber">
            <Trophy className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-sm font-bold tracking-tight neu-text-primary break-words">
              Official Winners Announced — {slot.title}
            </h2>
            <p className="text-xs font-medium neu-text-amber">
              First {slot.maxSlots} verified viewers • Announced at{' '}
              <span className="font-mono tabular-nums">
                {formatTimestampWithSeconds(slot.announcedAt)}
              </span>
            </p>
          </div>
        </div>
        <StatusBadge status="announced" label="Winners Confirmed" />
      </div>

      <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {slot.entries.map((winner) => {
          const contactLabel =
            winner.maskedEmail || winner.maskedContact || winner.discordId || '';
          return (
            <div
              key={winner._id || winner.serialNumber}
              className="neu-card-sm flex items-center justify-between rounded-lg px-3.5 py-2.5"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold tabular-nums neu-text-amber">
                    #{winner.serialNumber}
                  </span>
                  <span className="truncate text-xs font-semibold neu-text-primary">
                    {winner.name}
                  </span>
                </div>
                {contactLabel && (
                  <p className="mt-0.5 truncate font-mono text-[11px] neu-text-secondary">
                    {contactLabel}
                  </p>
                )}
              </div>
              <span className="ml-2 shrink-0 font-mono text-[11px] font-medium tabular-nums neu-text-yes">
                {formatTimestampWithSeconds(winner.registeredAt)}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
