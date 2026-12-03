import { Trophy } from 'lucide-react';
import { formatTimestampWithSeconds } from '../lib/formatters';
import { Modal } from './ui/Modal';
import { StatusBadge } from './ui/StatusBadge';
import { EmptyState } from './ui/EmptyState';

export function DropResultsModal({ slot, onClose }) {
  if (!slot) return null;

  const entries = slot.entries || [];

  return (
    <Modal
      open={Boolean(slot)}
      onClose={onClose}
      title={slot.title}
      subtitle={`${slot.reward || 'Viewer Drop'} • ${slot.filledCount}/${slot.maxSlots} claimed`}
      maxWidth="max-w-2xl"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-zinc-800/80 bg-zinc-950/60 px-3.5 py-2.5 text-xs">
          <div className="flex items-center gap-2">
            <StatusBadge status={slot.winnersAnnounced ? 'announced' : slot.status} />
            {slot.winnersAnnounced && slot.announcedAt && (
              <span className="font-mono text-[11px] text-amber-400">
                Announced at {formatTimestampWithSeconds(slot.announcedAt)}
              </span>
            )}
          </div>
          <span className="font-mono text-[11px] text-zinc-400">
            {entries.length} {entries.length === 1 ? 'winner' : 'winners'}
          </span>
        </div>

        {entries.length === 0 ? (
          <EmptyState
            icon={Trophy}
            title="No entries were recorded"
            description="This drop ended without any registered entries."
          />
        ) : (
          <div className="overflow-x-auto rounded-md border border-zinc-800">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-800/80 bg-zinc-950/70 text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                <tr>
                  <th className="px-4 py-2.5 w-16">#</th>
                  <th className="px-4 py-2.5">Viewer Name</th>
                  <th className="px-4 py-2.5 hidden sm:table-cell">Contact</th>
                  <th className="px-4 py-2.5 text-right">Time (HH:MM:SS)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {entries.map((entry) => (
                  <tr key={entry._id || entry.serialNumber} className="hover:bg-zinc-900/40">
                    <td className="px-4 py-2.5 font-mono font-semibold tabular-nums text-rose-400">
                      #{entry.serialNumber}
                    </td>
                    <td className="px-4 py-2.5 font-medium text-zinc-100">{entry.name}</td>
                    <td className="px-4 py-2.5 font-mono text-zinc-400 hidden sm:table-cell">
                      {entry.maskedContact || entry.maskedEmail}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums text-emerald-400">
                      {formatTimestampWithSeconds(entry.registeredAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Modal>
  );
}
