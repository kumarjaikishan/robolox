import { useState } from 'react';
import { ExternalLink, Info, RefreshCw, Youtube } from 'lucide-react';
import { SkeletonBlock } from './ui/SkeletonBlock';
import { ChannelInfoModal } from './ChannelInfoModal';

export function ChannelHeaderCard({ channel, loading, refreshing, onRefresh }) {
  const [infoOpen, setInfoOpen] = useState(false);

  if (loading && !channel) {
    return <SkeletonBlock className="h-24 w-full rounded-lg" />;
  }

  if (!channel) return null;

  return (
    <section className="rounded-lg border border-zinc-800 bg-[#111113] p-4 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5 min-w-0">
          {channel.avatarUrl ? (
            <img
              src={channel.avatarUrl}
              alt={channel.name}
              className="h-12 w-12 shrink-0 rounded-full border border-zinc-800 object-cover bg-zinc-900"
            />
          ) : (
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-zinc-800 bg-zinc-900 text-rose-500">
              <Youtube className="h-6 w-6" />
            </div>
          )}

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base font-semibold tracking-tight text-zinc-100 truncate">
                {channel.name}
              </h1>
              <span className="rounded-md border border-zinc-800 bg-zinc-900 px-1.5 py-0.5 font-mono text-[11px] text-zinc-400">
                {channel.handle}
              </span>
              <span className="text-xs font-medium text-zinc-400">
                • {channel.subscribersText}
              </span>
            </div>

            <p className="mt-1 text-xs leading-relaxed text-zinc-400 line-clamp-2">
              {channel.tagline || channel.description}
            </p>

            {channel.games?.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {channel.games.map((game) => (
                  <span
                    key={game}
                    className="rounded border border-zinc-800/90 bg-zinc-900/60 px-2 py-0.5 text-[11px] text-zinc-400"
                  >
                    {game}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setInfoOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-800 hover:text-white active:scale-[0.98]"
            title="View full channel info"
          >
            <Info className="h-3.5 w-3.5 text-zinc-400" />
            <span>Info</span>
          </button>
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-zinc-100 active:scale-[0.98] disabled:opacity-50"
              title="Sync live info from YouTube"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span>Sync</span>
            </button>
          )}
          <a
            href={channel.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md bg-rose-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-rose-500 active:scale-[0.98]"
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
