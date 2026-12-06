import { CheckCircle2 } from 'lucide-react';
import { Modal } from './ui/Modal';

const STEPS = [
  {
    title: 'Fill Your Details First (Required)',
    desc: 'Click the Profile button at the top and enter your Name / Gamer Tag plus at least one contact method (Discord ID, Email, or Contact Number) so we can reach you if you win.',
  },
  {
    title: 'Follow Doz Playz (Optional)',
    desc: 'Subscribing to Doz Playz (@dozplayz) is completely optional and not required to enter or win, though it helps you catch live drops.',
  },
  {
    title: 'Watch the Live Stream / Video Carefully',
    desc: 'Watch the stream or video closely to catch the secret code (or code fragments) when the streamer shares it.',
  },
  {
    title: 'Paste the Code & Claim Fast',
    desc: 'When the drop is unlocked, paste the secret code and click Claim Slot. Only the fastest viewers within the slot limit win!',
  },
  {
    title: 'Winner Announcement',
    desc: 'Once the drop closes, the channel owner announces the verified winners right here on the DropZone page.',
  },
];

export function HowToJoinModal({ open, onClose }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="How to Participate"
      subtitle="Follow these simple steps to join a Doz Playz code drop"
      maxWidth="max-w-lg"
    >
      <div className="space-y-3">
        <ol className="space-y-2.5">
          {STEPS.map((step, idx) => (
            <li
              key={step.title}
              className="flex items-start gap-3 rounded-md border border-zinc-800/80 bg-zinc-950/60 p-3"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-rose-600 font-mono text-xs font-bold text-white">
                {idx + 1}
              </span>
              <div className="min-w-0">
                <h3 className="text-xs font-semibold text-zinc-100">{step.title}</h3>
                <p className="mt-0.5 text-xs leading-relaxed text-zinc-400">
                  {step.desc}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-md bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-500 active:scale-[0.98]"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>OK, Got It</span>
          </button>
        </div>
      </div>
    </Modal>
  );
}
