import { useState } from 'react';
import { Check, Pencil, UserCheck } from 'lucide-react';

export function ViewerProfileCard({ profile, onSave }) {
  const [editing, setEditing] = useState(
    !profile.name || !profile.email || !profile.contact
  );
  const [form, setForm] = useState(profile);
  const [savedToast, setSavedToast] = useState(false);

  const isComplete = Boolean(profile.name && profile.email && profile.contact);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.contact.trim()) return;
    onSave({
      name: form.name.trim(),
      email: form.email.trim(),
      contact: form.contact.trim(),
    });
    setEditing(false);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  return (
    <section className="neu-card rounded-xl p-4 sm:p-5">
      <div className="neu-divider-b flex items-center justify-between pb-3">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider neu-text-muted">
            Step 1 • Viewer Details
          </span>
          <h2 className="font-display mt-0.5 text-sm font-bold tracking-tight neu-text-primary">
            Your Contact Profile
          </h2>
        </div>

        {isComplete && !editing && (
          <button
            type="button"
            onClick={() => {
              setForm(profile);
              setEditing(true);
            }}
            className="neu-btn inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold"
          >
            <Pencil className="h-3 w-3" />
            Edit
          </button>
        )}
      </div>

      {!editing && isComplete ? (
        <div className="mt-3.5 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-medium neu-text-yes">
            <UserCheck className="h-4 w-4" />
            <span>
              {savedToast ? 'Profile saved!' : 'Ready — your details will be attached automatically'}
            </span>
          </div>
          <div className="neu-inset-sm grid grid-cols-1 gap-2 rounded-lg p-3 text-xs">
            <div className="flex justify-between gap-2">
              <span className="neu-text-muted">Name</span>
              <span className="font-semibold neu-text-primary truncate">{profile.name}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="neu-text-muted">Email</span>
              <span className="font-mono neu-text-secondary truncate">{profile.email}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="neu-text-muted">Contact</span>
              <span className="font-mono neu-text-secondary truncate">{profile.contact}</span>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-3.5 space-y-3">
          <div>
            <label className="block text-xs font-medium neu-text-secondary mb-1.5">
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
            <label className="block text-xs font-medium neu-text-secondary mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              placeholder="you@example.com"
              className="neu-input w-full rounded-md px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium neu-text-secondary mb-1.5">
              Contact (WhatsApp / Phone / Discord)
            </label>
            <input
              type="text"
              required
              value={form.contact}
              onChange={(e) => setForm((f) => ({ ...f, contact: e.target.value }))}
              placeholder="+91 98XXXXXX10 or @discord"
              className="neu-input w-full rounded-md px-3.5 py-2 text-sm"
            />
          </div>

          <div className="flex items-center gap-2.5 pt-1">
            <button
              type="submit"
              className="neu-btn-primary inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold"
            >
              <Check className="h-3.5 w-3.5" />
              Save Viewer Profile
            </button>
            {isComplete && (
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="neu-btn rounded-md px-3 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      )}
    </section>
  );
}
