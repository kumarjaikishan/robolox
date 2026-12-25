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
          className={`flex items-start gap-3 rounded-lg p-4 text-xs font-medium leading-relaxed ${
            isSuccess
              ? 'neu-inset-yes neu-text-yes'
              : isError
              ? 'neu-inset-no neu-text-no'
              : 'neu-inset-sm neu-text-secondary'
          }`}
        >
          {isSuccess ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>{message}</span>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="neu-btn-accent rounded-md px-5 py-2 text-xs font-semibold active:scale-[0.98]"
          >
            Got it
          </button>
        </div>
      </div>
    </Modal>
  );
}
