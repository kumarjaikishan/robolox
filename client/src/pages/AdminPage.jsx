import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Pencil,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Trophy,
  Unlock,
  X,
} from 'lucide-react';
import { api } from '../lib/api';
import { socket } from '../lib/socket';
import { formatTimestampWithSeconds } from '../lib/formatters';
import { StatusBadge } from '../components/ui/StatusBadge';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { ConfirmModal } from '../components/ui/ConfirmModal';

const ADMIN_KEY_STORAGE = 'dozplayz_admin_secret';
const PRESET_SLOTS = [1, 5, 10, 15, 25];

export default function AdminPage({ channel = null }) {
  const [secret, setSecret] = useState(() => sessionStorage.getItem(ADMIN_KEY_STORAGE) || '');
  const [secretInput, setSecretInput] = useState('');
  const [showSecret, setShowSecret] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [authError, setAuthError] = useState('');

  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    title: '',
    reward: '',
    secretCode: '',
    maxSlots: 1,
    timing: 'immediate',
    startsAt: '',
    isLocked: false,
  });
  const [creating, setCreating] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createError, setCreateError] = useState('');
  const [actionMessage, setActionMessage] = useState(null);
  const [editingSlot, setEditingSlot] = useState(null);
  const [editForm, setEditForm] = useState({
    title: '',
    reward: '',
    secretCode: '',
    maxSlots: 5,
    timing: 'immediate',
    startsAt: '',
    isLocked: false,
  });
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState('');
  const [deletingSlot, setDeletingSlot] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [copiedKey, setCopiedKey] = useState('');

  const loadSlots = async (key) => {
    setLoading(true);
    try {
      const data = await api.getAdminSlots(key);
      setSlots(data.slots || []);
      setAuthed(true);
      socket.emit('admin:join', key);
    } catch (err) {
      setAuthed(false);
      setAuthError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (secret) {
      loadSlots(secret);
    }
  }, [secret]);

  useEffect(() => {
    if (!actionMessage) return;
    const timer = setTimeout(() => setActionMessage(null), 4000);
    return () => clearTimeout(timer);
  }, [actionMessage]);

  useEffect(() => {
    const onAdminSlotUpdate = (updatedSlot) => {
      if (!updatedSlot) return;
      setSlots((prev) => {
        const exists = prev.some((s) => s._id === updatedSlot._id);
        return exists
          ? prev.map((s) => (s._id === updatedSlot._id ? updatedSlot : s))
          : [updatedSlot, ...prev];
      });
    };

    socket.on('admin:slot_update', onAdminSlotUpdate);
    return () => {
      socket.off('admin:slot_update', onAdminSlotUpdate);
    };
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      await api.verifyAdmin(secretInput.trim());
      sessionStorage.setItem(ADMIN_KEY_STORAGE, secretInput.trim());
      setSecret(secretInput.trim());
    } catch (err) {
      setAuthError(err.message);
    }
  };

  const handleCreateSlot = async (e) => {
    e.preventDefault();
    setCreating(true);
    setCreateError('');
    setActionMessage(null);
    try {
      if (form.timing === 'schedule' && !form.startsAt) {
        setCreateError('Please select a schedule date and time.');
        setCreating(false);
        return;
      }

      const { slot } = await api.createSlot(secret, {
        title: form.title,
        reward: form.reward,
        secretCode: form.secretCode,
        maxSlots: Number(form.maxSlots),
        startsAt:
          form.timing === 'schedule' && form.startsAt
            ? new Date(form.startsAt).toISOString()
            : null,
        isLocked: form.timing === 'schedule' ? true : Boolean(form.isLocked),
      });
      setSlots((prev) => {
        const withoutDup = prev.filter((s) => s._id !== slot._id);
        return [slot, ...withoutDup];
      });
      setForm({
        title: '',
        reward: '',
        secretCode: '',
        maxSlots: 1,
        timing: 'immediate',
        startsAt: '',
        isLocked: false,
      });
      setCreateModalOpen(false);
      setActionMessage({
        type: 'success',
        text: `Created active slot "${slot.title}" with ${slot.maxSlots} winner slots.`,
      });
    } catch (err) {
      setCreateError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const handleAnnounce = async (slotId) => {
    try {
      const { slot } = await api.announceWinners(secret, slotId);
      setSlots((prev) => prev.map((s) => (s._id === slot._id ? slot : s)));
      setActionMessage({
        type: 'success',
        text: `Winners announced publicly for "${slot.title}"!`,
      });
    } catch (err) {
      setActionMessage({ type: 'error', text: err.message });
    }
  };

  const handleToggleStatus = async (slot) => {
    const nextStatus = slot.status === 'closed' ? 'open' : 'closed';
    try {
      const { slot: updated } = await api.updateSlotStatus(secret, slot._id, nextStatus);
      setSlots((prev) => prev.map((s) => (s._id === updated._id ? updated : s)));
      setActionMessage({
        type: 'success',
        text:
          nextStatus === 'open'
            ? `Reopened "${updated.title}" — now accepting entries!`
            : `Closed "${updated.title}".`,
      });
    } catch (err) {
      setActionMessage({ type: 'error', text: err.message });
    }
  };

  const handleToggleActive = async (slot) => {
    try {
      const { slot: updated } = await api.updateSlotActive(
        secret,
        slot._id,
        !slot.isActive
      );
      setSlots((prev) => prev.map((s) => (s._id === updated._id ? updated : s)));
      setActionMessage({
        type: 'success',
        text: updated.isActive
          ? `"${updated.title}" is now visible on the main DropZone page.`
          : `"${updated.title}" moved to Recent Completed Drops.`,
      });
    } catch (err) {
      setActionMessage({ type: 'error', text: err.message });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingSlot) return;
    setDeleting(true);
    try {
      await api.deleteSlot(secret, deletingSlot._id);
      setSlots((prev) => prev.filter((s) => s._id !== deletingSlot._id));
      setActionMessage({
        type: 'success',
        text: `Deleted drop "${deletingSlot.title}".`,
      });
      setDeletingSlot(null);
    } catch (err) {
      setActionMessage({ type: 'error', text: err.message });
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteEntry = async (slotId, entryId, entryName) => {
    try {
      const { slot: updated } = await api.deleteEntry(secret, slotId, entryId);
      setSlots((prev) => prev.map((s) => (s._id === updated._id ? updated : s)));
      setActionMessage({
        type: 'success',
        text: `Removed "${entryName}" from registered entries.`,
      });
    } catch (err) {
      setActionMessage({ type: 'error', text: err.message });
    }
  };

  const toLocalDateTimeInput = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
      d.getHours()
    )}:${pad(d.getMinutes())}`;
  };

  const handleToggleLock = async (slot) => {
    try {
      const { slot: updated } = await api.updateSlotLock(
        secret,
        slot._id,
        !slot.isLocked
      );
      setSlots((prev) => prev.map((s) => (s._id === updated._id ? updated : s)));
      setActionMessage({
        type: 'success',
        text: updated.isLocked
          ? `Locked entries for "${updated.title}".`
          : `Unlocked entries for "${updated.title}" — viewers can now enter codes!`,
      });
    } catch (err) {
      setActionMessage({ type: 'error', text: err.message });
    }
  };

  const handleCopyText = async (key, value) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? '' : prev)), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleCloneSlot = (slot) => {
    setForm({
      title: slot.title || '',
      reward: slot.reward || '',
      secretCode: '',
      maxSlots: slot.maxSlots || 1,
      timing: 'immediate',
      startsAt: '',
      isLocked: false,
    });
    setCreateError('');
    setCreateModalOpen(true);
  };

  const handleExportCsv = (slot) => {
    const entries = slot.entries || [];
    if (entries.length === 0) return;

    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const headers = ['Serial', 'Name', 'Email', 'Contact', 'Discord ID', 'Timestamp'];
    const rows = entries.map((e) => [
      `#${e.serialNumber}`,
      e.name,
      e.email || '',
      e.contact || '',
      e.discordId || '',
      formatTimestampWithSeconds(e.registeredAt),
    ]);

    const csv = [headers, ...rows].map((r) => r.map(escapeCsv).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const slug = (slot.title || 'drop')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    link.href = url;
    link.download = `${slug || 'drop'}-winners.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const openEditModal = (slot) => {
    setEditingSlot(slot);
    const hasFutureSchedule =
      slot.startsAt && new Date(slot.startsAt).getTime() > Date.now();
    setEditForm({
      title: slot.title || '',
      reward: slot.reward || '',
      secretCode: slot.secretCode || '',
      maxSlots: slot.maxSlots || 5,
      timing: hasFutureSchedule ? 'schedule' : 'immediate',
      startsAt: toLocalDateTimeInput(slot.startsAt),
      isLocked: Boolean(slot.isLocked),
    });
    setEditError('');
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingSlot) return;
    setSavingEdit(true);
    setEditError('');
    try {
      if (editForm.timing === 'schedule' && !editForm.startsAt) {
        setEditError('Please select a schedule date and time.');
        setSavingEdit(false);
        return;
      }

      const { slot: updated } = await api.updateSlot(secret, editingSlot._id, {
        title: editForm.title,
        reward: editForm.reward,
        secretCode: editForm.secretCode,
        maxSlots: Number(editForm.maxSlots),
        startsAt:
          editForm.timing === 'schedule' && editForm.startsAt
            ? new Date(editForm.startsAt).toISOString()
            : null,
        isLocked: editForm.timing === 'schedule' ? true : Boolean(editForm.isLocked),
      });
      setSlots((prev) => prev.map((s) => (s._id === updated._id ? updated : s)));
      setEditingSlot(null);
      setActionMessage({
        type: 'success',
        text: `Updated drop "${updated.title}".`,
      });
    } catch (err) {
      setEditError(err.message);
    } finally {
      setSavingEdit(false);
    }
  };

  if (!authed) {
    return (
      <div className="mx-auto max-w-md pt-6">
        <section className="rounded-lg border border-zinc-800 bg-[#111113] p-6">
          <div className="flex items-center gap-2.5">
            {channel?.avatarUrl ? (
              <img
                src={channel.avatarUrl}
                alt={channel.name || 'Doz Playz'}
                className="h-9 w-9 rounded-full border border-zinc-800 object-cover bg-zinc-900"
              />
            ) : (
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-800 bg-zinc-900 text-rose-500">
                <ShieldCheck className="h-5 w-5" />
              </div>
            )}
            <div>
              <h1 className="text-base font-semibold tracking-tight text-zinc-100">
                Channel Owner Console
              </h1>
              <p className="text-xs text-zinc-400">
                Enter your admin secret to manage code drops
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="mt-4 space-y-3">
            <div className="relative">
              <input
                type={showSecret ? 'text' : 'password'}
                required
                value={secretInput}
                onChange={(e) => setSecretInput(e.target.value)}
                placeholder="Enter admin secret"
                className="w-full rounded-md border border-zinc-800 bg-zinc-950 py-2 pl-3 pr-10 font-mono text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500"
              />
              <button
                type="button"
                onClick={() => setShowSecret((prev) => !prev)}
                aria-label={showSecret ? 'Hide admin secret' : 'Show admin secret'}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-zinc-400 transition-colors hover:text-zinc-200 focus-visible:outline-none"
              >
                {showSecret ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {authError && <p className="text-xs text-rose-400">{authError}</p>}
            <button
              type="submit"
              className="w-full rounded-md bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-500"
            >
              Unlock Owner Panel
            </button>
          </form>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Admin Top Action Bar */}
      <section className="rounded-lg border border-zinc-800 bg-[#111113] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
              Channel Owner Console
            </span>
            <h1 className="font-display mt-0.5 text-lg font-bold tracking-tight text-zinc-100">
              Manage Code Drops
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setCreateError('');
                setCreateModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-md bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-500 active:scale-[0.98]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Launch New Drop</span>
            </button>

            <button
              type="button"
              onClick={() => {
                sessionStorage.removeItem(ADMIN_KEY_STORAGE);
                setSecret('');
                setSecretInput('');
                setActionMessage(null);
                setAuthed(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {actionMessage && (
          <div
            className={`mt-3 flex items-center justify-between gap-2 rounded-md border px-3 py-2 text-xs ${
              actionMessage.type === 'error'
                ? 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
            }`}
          >
            <div className="flex items-center gap-2">
              {actionMessage.type === 'error' ? (
                <AlertCircle className="h-4 w-4 shrink-0" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              )}
              <span>{actionMessage.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setActionMessage(null)}
              aria-label="Dismiss message"
              className="rounded p-0.5 opacity-70 transition-opacity hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </section>

      {/* Create Drop Modal */}
      <Modal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Launch New Drop"
        subtitle="Set the secret code and winner slot limit for viewers"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleCreateSlot} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-400">
              Drop Title
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="e.g. Minecraft Realm Giveaway #4"
              className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-rose-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-400">
              Reward Description
            </label>
            <textarea
              rows={3}
              maxLength={500}
              value={form.reward}
              onChange={(e) => setForm((f) => ({ ...f, reward: e.target.value }))}
              placeholder="e.g. 5x Gift Cards"
              className="w-full resize-y rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-rose-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-400">
                Real Secret Code
              </label>
              <input
                type="text"
                required
                value={form.secretCode}
                onChange={(e) => setForm((f) => ({ ...f, secretCode: e.target.value }))}
                placeholder="DOZ-LIVE-777"
                className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-rose-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-400">
                Slot Limit
              </label>
              <input
                type="number"
                min={1}
                max={500}
                required
                value={form.maxSlots}
                onChange={(e) => setForm((f) => ({ ...f, maxSlots: e.target.value }))}
                className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-sm text-zinc-100 focus:border-rose-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs text-zinc-500">Quick slots:</span>
            {PRESET_SLOTS.map((count) => (
              <button
                key={count}
                type="button"
                onClick={() => setForm((f) => ({ ...f, maxSlots: count }))}
                className={`rounded border px-2.5 py-1 font-mono text-xs transition-colors ${
                  Number(form.maxSlots) === count
                    ? 'border-rose-500/50 bg-rose-500/10 text-rose-300'
                    : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:bg-zinc-900'
                }`}
              >
                {count}
              </button>
            ))}
          </div>

          {/* Timing Mode */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-400">
              Drop Timing
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  setForm((f) => ({ ...f, timing: 'immediate', startsAt: '' }))
                }
                className={`rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
                  form.timing === 'immediate'
                    ? 'border-rose-500/60 bg-rose-500/10 text-rose-200'
                    : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:bg-zinc-900'
                }`}
              >
                Immediate
              </button>
              <button
                type="button"
                onClick={() =>
                  setForm((f) => ({ ...f, timing: 'schedule', isLocked: true }))
                }
                className={`rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
                  form.timing === 'schedule'
                    ? 'border-amber-500/60 bg-amber-500/10 text-amber-200'
                    : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:bg-zinc-900'
                }`}
              >
                Schedule
              </button>
            </div>
          </div>

          {form.timing === 'schedule' ? (
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-zinc-400">
                Schedule Start Date &amp; Time
              </label>
              <input
                type="datetime-local"
                required
                value={form.startsAt}
                onChange={(e) => setForm((f) => ({ ...f, startsAt: e.target.value }))}
                className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-sm text-zinc-100 focus:border-rose-500 focus:outline-none"
              />
              <p className="text-[11px] text-amber-400/90">
                Scheduled drops are created locked with a countdown timer until you manually unlock them.
              </p>
            </div>
          ) : (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                Entry Access
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, isLocked: false }))}
                  className={`rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
                    !form.isLocked
                      ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-200'
                      : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:bg-zinc-900'
                  }`}
                >
                  Open Immediately
                </button>
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, isLocked: true }))}
                  className={`rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
                    form.isLocked
                      ? 'border-amber-500/60 bg-amber-500/10 text-amber-200'
                      : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:bg-zinc-900'
                  }`}
                >
                  Create Locked
                </button>
              </div>
            </div>
          )}

          {createError && (
            <div className="flex items-center gap-2 rounded-md border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{createError}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateModalOpen(false)}
              className="rounded-md border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-300 hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creating}
              className="inline-flex items-center gap-1.5 rounded-md bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-500 disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{creating ? 'Launching...' : 'Launch Active Slot'}</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Slots & Live Entries Management */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold tracking-tight text-zinc-200 px-1">
          All Drops &amp; Registered Winners ({slots.length})
        </h2>

        {!loading && slots.length === 0 ? (
          <EmptyState
            icon={Trophy}
            title="No code slots created yet"
            description="Create your first slot above with a secret code and slot limit (1, 5, 10, 15, etc.)."
          />
        ) : (
          slots.map((slot) => {
            const entries = slot.entries || [];
            const isFull = slot.status === 'full' || entries.length >= slot.maxSlots;
            const isScheduled =
              Boolean(slot.startsAt) && new Date(slot.startsAt).getTime() > Date.now();
            const primaryStatus = slot.winnersAnnounced
              ? 'announced'
              : slot.status === 'closed'
              ? 'closed'
              : isFull
              ? 'full'
              : isScheduled
              ? 'scheduled'
              : slot.isLocked
              ? 'locked'
              : 'open';

            return (
              <section
                key={slot._id}
                className="rounded-xl border border-zinc-800 bg-[#111113] overflow-hidden"
              >
                <div className="flex flex-col gap-3.5 border-b border-zinc-800/80 p-4 sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2.5">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-base font-bold tracking-tight text-zinc-100 break-words">
                        {slot.title}
                      </h3>
                      <p className="mt-1 text-xs text-zinc-400">
                        Code:{' '}
                        <span className="font-mono font-semibold text-zinc-200">
                          {slot.secretCode}
                        </span>{' '}
                        • Claimed:{' '}
                        <span className="font-mono tabular-nums text-zinc-200">
                          {entries.length} / {slot.maxSlots}
                        </span>
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                      {slot.isActive && (
                        <span className="rounded border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-rose-300">
                          Active
                        </span>
                      )}
                      <StatusBadge status={primaryStatus} />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    {slot.status === 'closed' ? (
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(slot)}
                        className="inline-flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-medium text-emerald-300 transition-colors hover:bg-emerald-500/20"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Reopen Drop</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleToggleLock(slot)}
                        className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                          slot.isLocked
                            ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                            : 'border-amber-500/40 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20'
                        }`}
                      >
                        {slot.isLocked ? (
                          <>
                            <Unlock className="h-3.5 w-3.5" />
                            <span>Unlock Drop</span>
                          </>
                        ) : (
                          <>
                            <Lock className="h-3.5 w-3.5" />
                            <span>Lock Drop</span>
                          </>
                        )}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => openEditModal(slot)}
                      className="inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-200 hover:bg-zinc-800"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCloneSlot(slot)}
                      className="inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-200 hover:bg-zinc-800"
                      title="Clone this drop's title, reward, and slot limit"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>Clone</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleExportCsv(slot)}
                      disabled={entries.length === 0}
                      className="inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-200 hover:bg-zinc-800 disabled:opacity-40 disabled:pointer-events-none"
                      title="Export winners to CSV"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>CSV</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleAnnounce(slot._id)}
                      disabled={entries.length === 0 || slot.winnersAnnounced}
                      className="inline-flex items-center gap-1.5 rounded-md bg-amber-500 px-3 py-1.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-amber-400 disabled:opacity-40 disabled:pointer-events-none"
                    >
                      <Trophy className="h-3.5 w-3.5" />
                      <span>
                        {slot.winnersAnnounced ? 'Winners Announced' : 'Announce Winners'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleActive(slot)}
                      className="inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-200 hover:bg-zinc-800"
                      title={
                        slot.isActive
                          ? 'Move to Recent Completed Drops (hide from live section)'
                          : 'Show on main DropZone page'
                      }
                    >
                      {slot.isActive ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          <span>Archive</span>
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          <span>Show Live</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeletingSlot(slot)}
                      className="inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs text-rose-400 hover:bg-rose-500/10"
                      title="Delete slot"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {entries.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-zinc-800/70 bg-zinc-950/60 text-[11px] uppercase tracking-wider text-zinc-400">
                        <tr>
                          <th className="px-3 py-2 w-12 sm:px-4 sm:w-16">#</th>
                          <th className="px-3 py-2 sm:px-4">Name</th>
                          <th className="px-3 py-2 sm:px-4">Email</th>
                          <th className="px-3 py-2 sm:px-4">Contact</th>
                          <th className="px-3 py-2 sm:px-4">Discord ID</th>
                          <th className="px-3 py-2 text-right whitespace-nowrap sm:px-4">Timestamp (s)</th>
                          <th className="px-3 py-2 text-right whitespace-nowrap sm:px-4">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-800/60">
                        {entries.map((entry) => (
                          <tr key={entry._id || entry.serialNumber}>
                            <td className="px-3 py-2 font-mono font-semibold tabular-nums text-rose-400 sm:px-4">
                              #{entry.serialNumber}
                            </td>
                            <td className="px-3 py-2 font-medium whitespace-nowrap text-zinc-100 sm:px-4">
                              {entry.name}
                            </td>
                            <td className="px-3 py-2 font-mono whitespace-nowrap text-zinc-300 sm:px-4">
                              {entry.email ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCopyText(`${entry._id}-email`, entry.email)
                                  }
                                  className="inline-flex items-center gap-1.5 hover:text-rose-400"
                                  title="Click to copy email"
                                >
                                  <span>{entry.email}</span>
                                  {copiedKey === `${entry._id}-email` ? (
                                    <Check className="h-3 w-3 text-emerald-400" />
                                  ) : (
                                    <Copy className="h-3 w-3 opacity-50" />
                                  )}
                                </button>
                              ) : (
                                '—'
                              )}
                            </td>
                            <td className="px-3 py-2 font-mono whitespace-nowrap text-zinc-300 sm:px-4">
                              {entry.contact ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCopyText(`${entry._id}-contact`, entry.contact)
                                  }
                                  className="inline-flex items-center gap-1.5 hover:text-rose-400"
                                  title="Click to copy contact"
                                >
                                  <span>{entry.contact}</span>
                                  {copiedKey === `${entry._id}-contact` ? (
                                    <Check className="h-3 w-3 text-emerald-400" />
                                  ) : (
                                    <Copy className="h-3 w-3 opacity-50" />
                                  )}
                                </button>
                              ) : (
                                '—'
                              )}
                            </td>
                            <td className="px-3 py-2 font-mono whitespace-nowrap text-zinc-400 sm:px-4">
                              {entry.discordId ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCopyText(`${entry._id}-discord`, entry.discordId)
                                  }
                                  className="inline-flex items-center gap-1.5 hover:text-rose-400"
                                  title="Click to copy Discord ID"
                                >
                                  <span>{entry.discordId}</span>
                                  {copiedKey === `${entry._id}-discord` ? (
                                    <Check className="h-3 w-3 text-emerald-400" />
                                  ) : (
                                    <Copy className="h-3 w-3 opacity-50" />
                                  )}
                                </button>
                              ) : (
                                '—'
                              )}
                            </td>
                            <td className="px-3 py-2 text-right font-mono tabular-nums whitespace-nowrap text-emerald-400 sm:px-4">
                              {formatTimestampWithSeconds(entry.registeredAt)}
                            </td>
                            <td className="px-3 py-2 text-right whitespace-nowrap sm:px-4">
                              <button
                                type="button"
                                onClick={() =>
                                  handleDeleteEntry(slot._id, entry._id, entry.name)
                                }
                                className="inline-flex items-center justify-center rounded border border-zinc-800 bg-zinc-900 p-1 text-rose-400 transition-colors hover:border-rose-500/40 hover:bg-rose-500/10"
                                title={`Remove ${entry.name}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="px-4 py-3 text-xs text-zinc-500">
                    No entries registered for this slot yet.
                  </p>
                )}
              </section>
            );
          })
        )}
      </div>

      <Modal
        open={Boolean(editingSlot)}
        onClose={() => setEditingSlot(null)}
        title="Edit Drop"
        subtitle={editingSlot ? `Editing "${editingSlot.title}"` : ''}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSaveEdit} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-400">
              Drop Title
            </label>
            <input
              type="text"
              required
              value={editForm.title}
              onChange={(e) => setEditForm((f) => ({ ...f, title: e.target.value }))}
              className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-rose-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-400">
              Reward Description
            </label>
            <textarea
              rows={3}
              maxLength={500}
              value={editForm.reward}
              onChange={(e) => setEditForm((f) => ({ ...f, reward: e.target.value }))}
              className="w-full resize-y rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-rose-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-400">
                Real Secret Code
              </label>
              <input
                type="text"
                required
                value={editForm.secretCode}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, secretCode: e.target.value }))
                }
                className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-sm text-zinc-100 focus:border-rose-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-400">
                Slot Limit
              </label>
              <input
                type="number"
                min={Math.max(1, editingSlot?.entries?.length || 1)}
                max={500}
                required
                value={editForm.maxSlots}
                onChange={(e) => setEditForm((f) => ({ ...f, maxSlots: e.target.value }))}
                className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-sm text-zinc-100 focus:border-rose-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Timing Mode */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-400">
              Drop Timing
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  setEditForm((f) => ({ ...f, timing: 'immediate', startsAt: '' }))
                }
                className={`rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
                  editForm.timing === 'immediate'
                    ? 'border-rose-500/60 bg-rose-500/10 text-rose-200'
                    : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:bg-zinc-900'
                }`}
              >
                Immediate
              </button>
              <button
                type="button"
                onClick={() =>
                  setEditForm((f) => ({ ...f, timing: 'schedule', isLocked: true }))
                }
                className={`rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
                  editForm.timing === 'schedule'
                    ? 'border-amber-500/60 bg-amber-500/10 text-amber-200'
                    : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:bg-zinc-900'
                }`}
              >
                Schedule
              </button>
            </div>
          </div>

          {editForm.timing === 'schedule' ? (
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-zinc-400">
                Schedule Start Date &amp; Time
              </label>
              <input
                type="datetime-local"
                required
                value={editForm.startsAt}
                onChange={(e) => setEditForm((f) => ({ ...f, startsAt: e.target.value }))}
                className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-sm text-zinc-100 focus:border-rose-500 focus:outline-none"
              />
              <p className="text-[11px] text-amber-400/90">
                Scheduled drops stay locked until you manually unlock them.
              </p>
            </div>
          ) : (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                Entry Access
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setEditForm((f) => ({ ...f, isLocked: false }))}
                  className={`rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
                    !editForm.isLocked
                      ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-200'
                      : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:bg-zinc-900'
                  }`}
                >
                  Open Immediately
                </button>
                <button
                  type="button"
                  onClick={() => setEditForm((f) => ({ ...f, isLocked: true }))}
                  className={`rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
                    editForm.isLocked
                      ? 'border-amber-500/60 bg-amber-500/10 text-amber-200'
                      : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:bg-zinc-900'
                  }`}
                >
                  Locked
                </button>
              </div>
            </div>
          )}

          {editError && (
            <div className="flex items-center gap-2 rounded-md border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{editError}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditingSlot(null)}
              className="rounded-md border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-300 hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingEdit}
              className="inline-flex items-center gap-1.5 rounded-md bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500 disabled:opacity-50"
            >
              <Check className="h-3.5 w-3.5" />
              <span>{savingEdit ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deletingSlot)}
        onClose={() => !deleting && setDeletingSlot(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Drop"
        message={
          deletingSlot
            ? `Are you sure you want to delete "${deletingSlot.title}"? All ${
                deletingSlot.entries?.length || 0
              } registered entries for this drop will be permanently removed.`
            : ''
        }
        confirmText="Delete Drop"
        loading={deleting}
      />
    </div>
  );
}
