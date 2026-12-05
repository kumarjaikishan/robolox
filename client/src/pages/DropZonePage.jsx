import { useEffect, useState } from 'react';
import { Eye } from 'lucide-react';
import { api } from '../lib/api';
import { socket } from '../lib/socket';
import { formatTimestampWithSeconds } from '../lib/formatters';
import { ChannelHeaderCard } from '../components/ChannelHeaderCard';
import { CodeRedeemCard } from '../components/CodeRedeemCard';
import { LiveEntriesFeed } from '../components/LiveEntriesFeed';
import { WinnerAnnouncementBanner } from '../components/WinnerAnnouncementBanner';
import { DropResultsModal } from '../components/DropResultsModal';
import { StatusBadge } from '../components/ui/StatusBadge';
import { PageSkeleton } from '../components/ui/SkeletonBlock';

export default function DropZonePage({
  channel,
  channelLoading,
  onRefreshChannel,
  refreshingChannel,
  connected = false,
  profile,
  onRequireProfile,
}) {
  const [activeSlot, setActiveSlot] = useState(null);
  const [recentSlots, setRecentSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRecentSlot, setSelectedRecentSlot] = useState(null);
  const [typingUsers, setTypingUsers] = useState([]);

  useEffect(() => {
    let mounted = true;
    api
      .getActiveSlot()
      .then((data) => {
        if (!mounted) return;
        setActiveSlot(data.activeSlot);
        setRecentSlots(data.recentSlots || []);
      })
      .catch((err) => console.error('Failed to load active slot:', err))
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const onSlotCreated = (newSlot) => {
      setActiveSlot(newSlot);
    };

    const onSlotUpdated = (updatedSlot) => {
      setActiveSlot((prev) =>
        prev && updatedSlot && prev._id === updatedSlot._id ? updatedSlot : prev
      );
    };

    const onSlotEntry = (payload) => {
      setActiveSlot((prev) => {
        if (!prev || prev._id !== payload.slotId) return prev;
        const exists = prev.entries?.some((e) => e.serialNumber === payload.entry.serialNumber);
        const nextEntries = exists ? prev.entries : [...(prev.entries || []), payload.entry];
        return {
          ...prev,
          filledCount: payload.filledCount,
          remainingSlots: payload.remainingSlots,
          status: payload.status,
          entries: nextEntries,
        };
      });
    };

    const onSlotFull = (payload) => {
      setActiveSlot((prev) =>
        prev && prev._id === payload.slotId
          ? { ...prev, status: 'full', remainingSlots: 0, filledCount: payload.filledCount }
          : prev
      );
    };

    const onSlotStatus = (payload) => {
      setActiveSlot((prev) =>
        prev && prev._id === payload.slotId ? { ...prev, status: payload.status } : prev
      );
    };

    const onWinnersAnnounced = (payload) => {
      setActiveSlot((prev) =>
        prev && prev._id === payload.slotId
          ? {
              ...prev,
              status: payload.status || 'closed',
              winnersAnnounced: true,
              announcedAt: payload.announcedAt,
              entries: payload.winners || prev.entries,
            }
          : prev
      );
    };

    const onTypingUsers = (payload) => {
      const list = Array.isArray(payload?.typers) ? payload.typers : [];
      setTypingUsers(list.filter((t) => t.id !== socket.id).map((t) => t.name));
    };

    socket.on('slot:created', onSlotCreated);
    socket.on('slot:updated', onSlotUpdated);
    socket.on('slot:entry', onSlotEntry);
    socket.on('slot:full', onSlotFull);
    socket.on('slot:status', onSlotStatus);
    socket.on('winners:announced', onWinnersAnnounced);
    socket.on('typing:users', onTypingUsers);

    return () => {
      socket.off('slot:created', onSlotCreated);
      socket.off('slot:updated', onSlotUpdated);
      socket.off('slot:entry', onSlotEntry);
      socket.off('slot:full', onSlotFull);
      socket.off('slot:status', onSlotStatus);
      socket.off('winners:announced', onWinnersAnnounced);
      socket.off('typing:users', onTypingUsers);
    };
  }, []);

  const handleRedeem = async (payload) => {
    const data = await api.redeemCode(payload);
    if (data.slot) {
      setActiveSlot(data.slot);
    }
    return data;
  };

  if (loading) {
    return <PageSkeleton />;
  }

  const showLiveEntries = Boolean(
    activeSlot && !activeSlot.isLocked && activeSlot.status !== 'closed'
  );

  return (
    <div className="space-y-4">
      <div className="animate-slide-down">
        <ChannelHeaderCard
          channel={channel}
          loading={channelLoading}
          refreshing={refreshingChannel}
          onRefresh={onRefreshChannel}
        />
      </div>

      <WinnerAnnouncementBanner slot={activeSlot} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div
          className={`${
            showLiveEntries ? 'lg:col-span-5' : 'lg:col-span-12'
          } animate-slide-left`}
        >
          <CodeRedeemCard
            slot={activeSlot}
            profile={profile}
            onRedeem={handleRedeem}
            onRequireProfile={onRequireProfile}
          />
        </div>

        {showLiveEntries && (
          <div className="lg:col-span-7 animate-slide-right">
            <LiveEntriesFeed
              slot={activeSlot}
              connected={connected}
              typingUsers={typingUsers}
            />
          </div>
        )}
      </div>

      {recentSlots.length > 0 && (
        <section className="animate-slide-up rounded-lg border border-zinc-800 bg-[#111113] p-4 sm:p-5">
          <h3 className="text-sm font-semibold tracking-tight text-zinc-100">
            Recent Completed Drops
          </h3>
          <div className="mt-3 divide-y divide-zinc-800/70">
            {recentSlots.map((slot) => (
              <div
                key={slot._id}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
              >
                <div>
                  <span className="font-medium text-zinc-200">{slot.title}</span>
                  <span className="ml-2 text-zinc-500">
                    ({slot.filledCount}/{slot.maxSlots} claimed)
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {slot.winnersAnnounced && (
                    <span className="font-mono text-[11px] text-amber-400">
                      Announced {formatTimestampWithSeconds(slot.announcedAt)}
                    </span>
                  )}
                  <StatusBadge status={slot.winnersAnnounced ? 'announced' : slot.status} />
                  <button
                    type="button"
                    onClick={() => setSelectedRecentSlot(slot)}
                    className="inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-800 hover:text-white active:scale-[0.98]"
                  >
                    <Eye className="h-3.5 w-3.5 text-zinc-400" />
                    <span>View Results</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <DropResultsModal
        slot={selectedRecentSlot}
        onClose={() => setSelectedRecentSlot(null)}
      />
    </div>
  );
}
