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
    <section className="rounded-lg border border-zinc-800 bg-[#111113] p-4 sm:p-5">
      <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
        <div>
          <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
            Step 1 • Viewer Details
          </span>
          <h2 className="mt-0.5 text-sm font-semibold tracking-tight text-zinc-100">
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
            className="inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs font-medium text-zinc-300 transition-colors hover:bg-zinc-800"
          >
            <Pencil className="h-3 w-3" />
            Edit
          </button>
        )}
      </div>

      {!editing && isComplete ? (
        <div className="mt-3.5 space-y-2.5">
          <div className="flex items-center gap-2 text-xs text-emerald-400">
            <UserCheck className="h-4 w-4" />
            <span>
              {savedToast ? 'Profile saved!' : 'Ready — your details will be attached automatically'}
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2 rounded-md border border-zinc-800/80 bg-zinc-950/60 p-3 text-xs">
            <div className="flex justify-between gap-2">
              <span className="text-zinc-500">Name</span>
              <span className="font-medium text-zinc-200 truncate">{profile.name}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-zinc-500">Email</span>
              <span className="font-mono text-zinc-300 truncate">{profile.email}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-zinc-500">Contact</span>
              <span className="font-mono text-zinc-300 truncate">{profile.contact}</span>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-3.5 space-y-3">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">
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
            <label className="block text-xs font-medium text-zinc-400 mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              placeholder="you@example.com"
              className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">
              Contact (WhatsApp / Phone / Discord)
            </label>
            <input
              type="text"
              required
              value={form.contact}
              onChange={(e) => setForm((f) => ({ ...f, contact: e.target.value }))}
              placeholder="+91 98XXXXXX10 or @discord"
              className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500"
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="submit"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-zinc-100 px-3 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-white active:scale-[0.98]"
            >
              <Check className="h-3.5 w-3.5" />
              Save Viewer Profile
            </button>
            {isComplete && (
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-md border border-zinc-800 px-3 py-2 text-xs font-medium text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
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
