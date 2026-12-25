import { useEffect, useState } from 'react';
import { AlertCircle, Check, User } from 'lucide-react';
import { Modal } from './ui/Modal';

export function ViewerProfileModal({ open, onClose, profile, onSave, promptMessage }) {
  const [form, setForm] = useState(profile);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setForm({
        name: profile.name || '',
        email: profile.email || '',
        contact: profile.contact || '',
        discordId: profile.discordId || '',
      });
      setError('');
    }
  }, [open, profile]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const name = form.name.trim();
    const email = form.email.trim();
    const contact = form.contact.replace(/\D/g, '');
    const discordId = form.discordId.replace(/[^a-zA-Z0-9]/g, '');

    if (!name) {
      setError('Name / Gamer Tag is required.');
      return;
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (contact && !/^\d{10}$/.test(contact)) {
      setError('Contact number must be exactly 10 digits.');
      return;
    }

    if (!email && !contact && !discordId) {
      setError('Please provide at least one contact method (Email, Contact Number, or Discord ID).');
      return;
    }

    onSave({
      name,
      email,
      contact,
      discordId,
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Your Contact Profile"
      subtitle="Provide your name and at least one way to reach you if you win"
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {promptMessage && (
          <div className="neu-inset-amber flex items-center gap-2 rounded-md px-3 py-2 text-xs font-medium neu-text-amber">
            <User className="h-4 w-4 shrink-0" />
            <span>{promptMessage}</span>
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-xs font-medium neu-text-secondary">
            Full Name / Gamer Tag
          </label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="e.g. Aarav Gaming"
            className="neu-input w-full rounded-md px-3.5 py-2 text-sm"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium neu-text-secondary">
            Email Address <span className="neu-text-muted">(Optional)</span>
          </label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            placeholder="you@example.com"
            className="neu-input w-full rounded-md px-3.5 py-2 text-sm"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="block text-xs font-medium neu-text-secondary">
              Contact Number <span className="neu-text-muted">(Optional)</span>
            </label>
            {form.contact.length > 0 && (
              <span className="font-mono text-[11px] tabular-nums neu-text-muted">
                {form.contact.length}/10
              </span>
            )}
          </div>
          <input
            type="tel"
            inputMode="numeric"
            maxLength={10}
            value={form.contact}
            onChange={(e) => {
              const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
              setForm((f) => ({ ...f, contact: digitsOnly }));
            }}
            placeholder="9876543210"
            className="neu-input w-full rounded-md px-3.5 py-2 font-mono text-sm"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium neu-text-secondary">
            Discord ID <span className="neu-text-muted">(Optional)</span>
          </label>
          <input
            type="text"
            maxLength={40}
            value={form.discordId}
            onChange={(e) => {
              const alphanumeric = e.target.value.replace(/[^a-zA-Z0-9]/g, '');
              setForm((f) => ({ ...f, discordId: alphanumeric }));
            }}
            placeholder="e.g. dozviewer07"
            className="neu-input w-full rounded-md px-3.5 py-2 font-mono text-sm"
          />
        </div>

        {error && (
          <div className="neu-inset-no flex items-center gap-2 rounded-md px-3 py-2 text-xs font-medium neu-text-no">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="neu-btn rounded-md px-3.5 py-2 text-xs font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="neu-btn-primary inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-xs font-semibold"
          >
            <Check className="h-3.5 w-3.5" />
            Save Profile
          </button>
        </div>
      </form>
    </Modal>
  );
}
