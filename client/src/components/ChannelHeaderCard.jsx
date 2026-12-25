import { useState } from 'react';
import { ExternalLink, Info, RefreshCw, Youtube } from 'lucide-react';
import { SkeletonBlock } from './ui/SkeletonBlock';
import { ChannelInfoModal } from './ChannelInfoModal';

export function ChannelHeaderCard({ channel, loading, refreshing, onRefresh }) {
  const [infoOpen, setInfoOpen] = useState(false);

  if (loading && !channel) {
    return <SkeletonBlock className="h-24 w-full rounded-xl" />;
  }

  if (!channel) return null;

  return (
    <section className="neu-card relative overflow-hidden rounded-xl p-4 sm:p-5">
      <div className="h-[2px] w-full bg-gradient-to-r from-rose-500 via-rose-500/45 to-transparent absolute top-0 left-0" />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4 min-w-0">
          {channel.avatarUrl ? (
            <div className="neu-avatar-frame h-15 w-15 shrink-0 rounded-full">
              <img
                src={channel.avatarUrl}
                alt={channel.name}
                className="h-full w-full rounded-full object-cover"
              />
            </div>
          ) : (
            <div className="neu-avatar-frame flex h-15 w-15 shrink-0 items-center justify-center rounded-full text-rose-500">
              <div className="neu-avatar-inner flex h-full w-full items-center justify-center rounded-full">
                <Youtube className="h-6 w-6" />
              </div>
            </div>
          )}

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-lg font-bold tracking-tight neu-text-primary truncate">
                {channel.name}
              </h1>
              <span className="neu-badge rounded-lg px-2 py-0.5 font-mono text-[11px] font-medium">
                {channel.handle}
              </span>
              <span className="text-xs font-medium neu-text-secondary">
                • {channel.subscribersText}
              </span>
            </div>

            <p className="mt-1 text-xs leading-relaxed neu-text-secondary line-clamp-2">
              {channel.tagline || channel.description}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => setInfoOpen(true)}
            className="neu-btn inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold"
            title="View full channel info"
          >
            <Info className="h-3.5 w-3.5 neu-text-muted" />
            <span>Info</span>
          </button>
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              className="neu-btn inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold"
              title="Sync live info from YouTube"
            >
              <RefreshCw className={`h-3.5 w-3.5 neu-text-muted ${refreshing ? 'animate-spin' : ''}`} />
              <span>Sync</span>
            </button>
          )}
          <a
            href={channel.url}
            target="_blank"
            rel="noreferrer"
            className="neu-btn-primary inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold"
          >
            <span>Visit Channel</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      <ChannelInfoModal
        open={infoOpen}
        onClose={() => setInfoOpen(false)}
        channel={channel}
        refreshing={refreshing}
        onRefresh={onRefresh}
      />
    </section>
  );
}
