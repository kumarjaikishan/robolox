import { useEffect, useRef, useState } from 'react';
import { Clock, KeyRound, Lock } from 'lucide-react';
import { socket } from '../lib/socket';
import { formatFullDateTime } from '../lib/formatters';
import { StatusBadge } from './ui/StatusBadge';
import { EmptyState } from './ui/EmptyState';
import { StatusModal } from './ui/StatusModal';
import { FlipCountdown } from './FlipCountdown';

function getCountdownParts(targetMs, nowMs) {
  const diff = Math.max(0, targetMs - nowMs);
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return {
    diff,
    days,
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  };
}

export function CodeRedeemCard({ slot, profile, onRedeem, onRequireProfile }) {
  const [code, setCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const typingTimeoutRef = useRef(null);

  const startsAtMs = slot?.startsAt ? new Date(slot.startsAt).getTime() : 0;
  const isScheduled = Boolean(startsAtMs && startsAtMs > nowMs);

  useEffect(() => {
    if (!startsAtMs || startsAtMs <= Date.now()) return;
    setNowMs(Date.now());
    const timer = setInterval(() => {
      const current = Date.now();
      setNowMs(current);
      if (current >= startsAtMs) {
        clearInterval(timer);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [startsAtMs]);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      if (profile?.name && slot?._id) {
        socket.emit('code:typing', { slotId: slot._id, name: profile.name, typing: false });
      }
    };
  }, [profile?.name, slot?._id]);

  const emitTyping = (value) => {
    const name = profile?.name?.trim();
    if (!name || !slot?._id) return;

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

    if (!value.trim()) {
      socket.emit('code:typing', { slotId: slot._id, name, typing: false });
      return;
    }

    socket.emit('code:typing', { slotId: slot._id, name, typing: true });
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('code:typing', { slotId: slot._id, name, typing: false });
    }, 2000);
  };

  if (!slot) {
    return (
      <section className="rounded-lg border border-zinc-800 bg-[#111113] p-5">
        <EmptyState
          icon={KeyRound}
          title="No Active Code Drop Right Now"
          description="Watch the latest Doz Playz video or live stream. As soon as Xtreme Doz opens a slot, it will appear here automatically."
        />
      </section>
    );
  }

  const isFull = slot.status === 'full' || slot.filledCount >= slot.maxSlots;
  const isClosed = slot.status === 'closed';
  const isLocked = Boolean(slot.isLocked);
  const isEntryLocked = isScheduled || isLocked;
  const countdown = isScheduled ? getCountdownParts(startsAtMs, nowMs) : null;
  const profileReady = Boolean(
    profile.name && (profile.email || profile.contact || profile.discordId)
  );
  const progressPct = Math.min(
    100,
    Math.round((slot.filledCount / Math.max(1, slot.maxSlots)) * 100)
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!code.trim() || isFull || isClosed || isEntryLocked) return;

    if (!profileReady) {
      onRequireProfile?.();
      return;
    }

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    if (profile?.name && slot?._id) {
      socket.emit('code:typing', { slotId: slot._id, name: profile.name, typing: false });
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await onRedeem({
        slotId: slot._id,
        name: profile.name,
        email: profile.email,
        contact: profile.contact,
        discordId: profile.discordId || '',
        code: code.trim(),
      });
      setFeedback({ type: 'success', text: res.message });
      setCode('');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="relative overflow-hidden rounded-lg border border-zinc-800/90 bg-[#0d0d10]/90 p-4 backdrop-blur-xs sm:p-5">
      <div className="h-[2px] w-full bg-gradient-to-r from-rose-600 via-rose-500/60 to-transparent absolute top-0 left-0" />
      <div className="flex items-start justify-between gap-3 border-b border-zinc-800/80 pb-3">
        <div>
          <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-rose-400">
            Live Giveaway • Redeem Drop Code
          </span>
          <h2 className="font-display mt-0.5 text-lg font-bold tracking-tight text-zinc-100">
            {slot.title}
          </h2>
          {slot.reward && (
            <p className="mt-0.5 whitespace-pre-line text-xs text-zinc-400">
              Reward: {slot.reward}
            </p>
          )}
        </div>
        <StatusBadge
          status={
            isFull
              ? 'full'
              : isScheduled
                ? 'scheduled'
                : isLocked
                  ? 'locked'
                  : slot.status
          }
        />
      </div>

      {!isScheduled && isLocked && !isFull && !isClosed && (
        <div className="mt-4 flex items-center gap-2 rounded-md border border-amber-500/30 bg-amber-500/5 px-3.5 py-2.5 text-xs text-amber-300">
          <Lock className="h-4 w-4 shrink-0 text-amber-400" />
          <span>
            Entries are currently locked by the channel owner — get ready to paste your code!
          </span>
        </div>
      )}

      {isScheduled && countdown && (
        <div className="relative mt-4 overflow-hidden rounded-lg border border-zinc-800 bg-zinc-950/90 p-4 shadow-inner sm:p-5">
          {/* Two soft ambient background glows */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -left-10 h-44 w-44 rounded-full bg-sky-500/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -bottom-10 h-44 w-44 rounded-full bg-rose-500/15 blur-3xl"
          />

          <div className="relative z-10">
            <div className="mb-3.5 flex items-center justify-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-rose-400">
              <Clock className="h-3.5 w-3.5" />
              <span>Drop Starts In</span>
            </div>
            <FlipCountdown
              days={countdown.days}
              hours={countdown.hours}
              minutes={countdown.minutes}
              seconds={countdown.seconds}
            />
            <p className="mt-3 text-center font-mono text-[11px] text-zinc-400">
              Starts: {formatFullDateTime(slot.startsAt)}
            </p>
          </div>
        </div>
      )}

      {/* Live Slot Counter & Segmented Gaming Progress */}
      <div className="mt-4">
        <div className="flex items-center justify-between text-xs">
          <span className="text-zinc-400 uppercase tracking-wider text-[11px] font-medium">
            Claimed Slots
          </span>
          <span className="font-display text-sm font-bold tabular-nums text-zinc-100">
            {slot.filledCount} / {slot.maxSlots}
          </span>
        </div>
        {slot.maxSlots <= 15 ? (
          <div className="mt-2 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${slot.maxSlots}, minmax(0, 1fr))` }}>
            {Array.from({ length: slot.maxSlots }, (_, idx) => {
              const filled = idx < slot.filledCount;
              return (
                <div
                  key={idx}
                  className={`h-2 rounded-xs transition-all duration-300 ${filled
                    ? isFull
                      ? 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.45)]'
                      : 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]'
                    : 'bg-zinc-900 border border-zinc-800'
                    }`}
                />
              );
            })}
          </div>
        ) : (
          <div className="mt-2 h-2 w-full overflow-hidden rounded-md bg-zinc-900 border border-zinc-800/80">
            <div
              className={`h-full transition-all duration-300 ${isFull ? 'bg-rose-500' : 'bg-emerald-500'
                }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        )}
      </div>

      {/* Redemption Form */}
      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1">
            Paste Secret Code from YouTube
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={code}
              onChange={(e) => {
                const val = e.target.value;
                setCode(val);
                emitTyping(val);
              }}
              onBlur={() => {
                if (profile?.name && slot?._id) {
                  socket.emit('code:typing', { slotId: slot._id, name: profile.name, typing: false });
                }
              }}
              disabled={isFull || isClosed || isEntryLocked || submitting}
              placeholder={
                isScheduled
                  ? 'Waiting for drop to start...'
                  : isLocked
                    ? 'Locked by channel owner...'
                    : isFull
                      ? 'Slot is full'
                      : isClosed
                        ? 'Slot is closed'
                        : 'Paste code here (e.g. DOZ-PLAYZ-99)'
              }
              className="w-full flex-1 rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2.5 font-mono text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500 disabled:opacity-50 disabled:cursor-not-allowed sm:py-2"
            />
            <button
              type="submit"
              disabled={!code.trim() || isFull || isClosed || isEntryLocked || submitting}
              className="inline-flex w-full shrink-0 items-center justify-center gap-1.5 rounded-md bg-rose-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-rose-500 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none sm:w-auto sm:py-2"
            >
              {isFull || isClosed || isEntryLocked ? (
                <>
                  <Lock className="h-3.5 w-3.5" />
                  <span>{isEntryLocked ? 'Locked' : isFull ? 'Full' : 'Closed'}</span>
                </>
              ) : (
                <span>{submitting ? 'Checking...' : 'Claim Slot'}</span>
              )}
            </button>
          </div>
        </div>

        {!profileReady && !isFull && !isClosed && (
          <p className="text-xs text-zinc-400">
            To participate,{' '}
            <button
              type="button"
              onClick={() => onRequireProfile?.()}
              className="font-medium text-rose-400 underline underline-offset-2 hover:text-rose-300"
            >
              fill your details first
            </button>
            .
          </p>
        )}
      </form>

      <StatusModal
        open={Boolean(feedback)}
        onClose={() => setFeedback(null)}
        type={feedback?.type}
        title={feedback?.type === 'success' ? 'Slot Claimed!' : 'Code Rejected'}
        message={feedback?.text}
      />
    </section>
  );
}
