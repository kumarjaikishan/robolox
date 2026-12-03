import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { Modal } from './Modal';

export function StatusModal({ open, onClose, type = 'info', title, message }) {
  const isSuccess = type === 'success';
  const isError = type === 'error';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title || (isSuccess ? 'Success' : isError ? 'Action Failed' : 'Notice')}
      maxWidth="max-w-md"
    >
      <div className="space-y-4">
        <div
          className={`flex items-start gap-3 rounded-md border p-3.5 text-xs leading-relaxed ${
            isSuccess
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
              : isError
              ? 'border-rose-500/30 bg-rose-500/10 text-rose-200'
              : 'border-zinc-800 bg-zinc-950 text-zinc-200'
          }`}
        >
          {isSuccess ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          )}
          <span>{message}</span>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md bg-zinc-100 px-4 py-1.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-white active:scale-[0.98]"
          >
            Got it
          </button>
        </div>
      </div>
    </Modal>
  );
}
