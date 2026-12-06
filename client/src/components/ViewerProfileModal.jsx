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
          <div className="flex items-center gap-2 rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
            <User className="h-4 w-4 shrink-0" />
            <span>{promptMessage}</span>
          </div>
        )}

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-400">
            Full Name / Gamer Tag
          </label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="e.g. Aarav Gaming"
            className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-400">
            Email Address <span className="text-zinc-500">(Optional)</span>
          </label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            placeholder="you@example.com"
            className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500"
          />
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label className="block text-xs font-medium text-zinc-400">
              Contact Number <span className="text-zinc-500">(Optional)</span>
            </label>
            {form.contact.length > 0 && (
              <span className="font-mono text-[11px] tabular-nums text-zinc-500">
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
            className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-400">
            Discord ID <span className="text-zinc-500">(Optional)</span>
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
            className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500"
          />
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-md border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-zinc-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-md bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-500 active:scale-[0.98]"
          >
            <Check className="h-3.5 w-3.5" />
            Save Profile
          </button>
        </div>
      </form>
    </Modal>
  );
}
