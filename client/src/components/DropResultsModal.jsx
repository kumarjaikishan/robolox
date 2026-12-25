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
        <div className="neu-inset-sm flex flex-wrap items-center justify-between gap-2 rounded-md px-3.5 py-2.5 text-xs">
          <div className="flex items-center gap-2">
            <StatusBadge status={slot.winnersAnnounced ? 'announced' : slot.status} />
            {slot.winnersAnnounced && slot.announcedAt && (
              <span className="font-mono text-[11px] font-medium neu-text-amber">
                Announced at {formatTimestampWithSeconds(slot.announcedAt)}
              </span>
            )}
          </div>
          <span className="font-mono text-[11px] neu-text-secondary">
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
          <div className="neu-inset-xs overflow-x-auto rounded-lg">
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] font-semibold uppercase tracking-wider neu-text-muted">
                <tr>
                  <th className="px-4 py-2.5 w-16">#</th>
                  <th className="px-4 py-2.5">Viewer Name</th>
                  <th className="px-4 py-2.5 hidden sm:table-cell">Contact</th>
                  <th className="px-4 py-2.5 text-right">Time (HH:MM:SS)</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => (
                  <tr key={entry._id || entry.serialNumber} className="neu-table-row">
                    <td className="px-4 py-2.5 font-mono font-semibold tabular-nums neu-text-no">
                      #{entry.serialNumber}
                    </td>
                    <td className="px-4 py-2.5 font-semibold neu-text-primary">{entry.name}</td>
                    <td className="px-4 py-2.5 font-mono neu-text-secondary hidden sm:table-cell">
                      {entry.maskedContact || entry.maskedEmail || entry.discordId || '—'}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono font-medium tabular-nums neu-text-yes">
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
