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
  const [activeSlots, setActiveSlots] = useState([]);
  const [recentSlots, setRecentSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRecentSlot, setSelectedRecentSlot] = useState(null);
  const [typingBySlot, setTypingBySlot] = useState({});

  useEffect(() => {
    let mounted = true;
    api
      .getActiveSlot()
      .then((data) => {
        if (!mounted) return;
        setActiveSlots(data.activeSlots || []);
        setRecentSlots(data.recentSlots || []);
      })
      .catch((err) => console.error('Failed to load active slots:', err))
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const upsertActive = (slot) => {
      if (!slot) return;
      setActiveSlots((prev) => {
        const exists = prev.some((s) => s._id === slot._id);
        return exists
          ? prev.map((s) => (s._id === slot._id ? slot : s))
          : [slot, ...prev];
      });
    };

    const onSlotCreated = (newSlot) => {
      if (!newSlot) return;
      upsertActive(newSlot);
      setRecentSlots((prev) => prev.filter((s) => s._id !== newSlot._id));
    };

    const onSlotUpdated = (updatedSlot) => {
      if (!updatedSlot) return;
      setActiveSlots((prev) =>
        prev.map((s) => (s._id === updatedSlot._id ? updatedSlot : s))
      );
    };

    const onSlotActive = (payload) => {
      if (!payload) return;
      if (payload.isActive && payload.slot) {
        upsertActive(payload.slot);
        setRecentSlots((prev) => prev.filter((s) => s._id !== payload.slotId));
      } else {
        setActiveSlots((prev) => prev.filter((s) => s._id !== payload.slotId));
        api
          .getActiveSlot()
          .then((data) => setRecentSlots(data.recentSlots || []))
          .catch(() => {});
      }
    };

    const onSlotDeleted = (payload) => {
      if (!payload?.slotId) return;
      setActiveSlots((prev) => prev.filter((s) => s._id !== payload.slotId));
    };

    const onSlotEntry = (payload) => {
      setActiveSlots((prev) =>
        prev.map((slot) => {
          if (slot._id !== payload.slotId) return slot;
          const exists = slot.entries?.some(
            (e) => e.serialNumber === payload.entry.serialNumber
          );
          const nextEntries = exists
            ? slot.entries
            : [...(slot.entries || []), payload.entry];
          return {
            ...slot,
            filledCount: payload.filledCount,
            remainingSlots: payload.remainingSlots,
            status: payload.status,
            entries: nextEntries,
          };
        })
      );
    };

    const onSlotFull = (payload) => {
      setActiveSlots((prev) =>
        prev.map((slot) =>
          slot._id === payload.slotId
            ? {
                ...slot,
                status: 'full',
                remainingSlots: 0,
                filledCount: payload.filledCount,
              }
            : slot
        )
      );
    };

    const onSlotStatus = (payload) => {
      setActiveSlots((prev) =>
        prev.map((slot) =>
          slot._id === payload.slotId ? { ...slot, status: payload.status } : slot
        )
      );
    };

    const onWinnersAnnounced = (payload) => {
      setActiveSlots((prev) =>
        prev.map((slot) =>
          slot._id === payload.slotId
            ? {
                ...slot,
                status: payload.status || 'closed',
                winnersAnnounced: true,
                announcedAt: payload.announcedAt,
                entries: payload.winners || slot.entries,
              }
            : slot
        )
      );
    };

    const onTypingUsers = (payload) => {
      const list = Array.isArray(payload?.typers) ? payload.typers : [];
      const grouped = {};
      for (const item of list) {
        if (item.id === socket.id || !item.slotId) continue;
        if (!grouped[item.slotId]) grouped[item.slotId] = [];
        grouped[item.slotId].push(item.name);
      }
      setTypingBySlot(grouped);
    };

    const onReconnect = () => {
      api
        .getActiveSlot()
        .then((data) => {
          setActiveSlots(data.activeSlots || []);
          setRecentSlots(data.recentSlots || []);
        })
        .catch(() => {});
    };

    socket.on('connect', onReconnect);
    socket.on('slot:created', onSlotCreated);
    socket.on('slot:updated', onSlotUpdated);
    socket.on('slot:active', onSlotActive);
    socket.on('slot:deleted', onSlotDeleted);
    socket.on('slot:entry', onSlotEntry);
    socket.on('slot:full', onSlotFull);
    socket.on('slot:status', onSlotStatus);
    socket.on('winners:announced', onWinnersAnnounced);
    socket.on('typing:users', onTypingUsers);

    return () => {
      socket.off('connect', onReconnect);
      socket.off('slot:created', onSlotCreated);
      socket.off('slot:updated', onSlotUpdated);
      socket.off('slot:active', onSlotActive);
      socket.off('slot:deleted', onSlotDeleted);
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
      setActiveSlots((prev) =>
        prev.map((s) => (s._id === data.slot._id ? data.slot : s))
      );
    }
    return data;
  };

  if (loading) {
    return <PageSkeleton />;
  }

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

      {activeSlots.length === 0 ? (
        <div className="animate-slide-left">
          <CodeRedeemCard
            slot={null}
            profile={profile}
            onRedeem={handleRedeem}
            onRequireProfile={onRequireProfile}
          />
        </div>
      ) : (
        <div className="space-y-5">
          {activeSlots.map((slot) => {
            const showLiveEntries = Boolean(!slot.isLocked && slot.status !== 'closed');

            return (
              <div key={slot._id} className="space-y-4">
                <WinnerAnnouncementBanner slot={slot} />

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                  <div
                    className={`${
                      showLiveEntries ? 'lg:col-span-5' : 'lg:col-span-12'
                    } animate-slide-left`}
                  >
                    <CodeRedeemCard
                      slot={slot}
                      profile={profile}
                      onRedeem={handleRedeem}
                      onRequireProfile={onRequireProfile}
                    />
                  </div>

                  {showLiveEntries && (
                    <div className="lg:col-span-7 animate-slide-right">
                      <LiveEntriesFeed
                        slot={slot}
                        connected={connected}
                        typingUsers={typingBySlot[slot._id] || []}
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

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
