import { ExternalLink, Gamepad2, RefreshCw, Users, Video, Youtube } from 'lucide-react';
import { formatFullDateTime } from '../lib/formatters';
import { PageSkeleton } from '../components/ui/SkeletonBlock';

export default function ChannelPage({ channel, loading, refreshing, onRefresh }) {
  if (loading && !channel) {
    return <PageSkeleton />;
  }

  if (!channel) return null;

  return (
    <div className="space-y-4">
      <section className="rounded-lg border border-zinc-800 bg-[#111113] p-5 sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            {channel.avatarUrl ? (
              <img
                src={channel.avatarUrl}
                alt={channel.name}
                className="h-16 w-16 shrink-0 rounded-lg border border-zinc-800 object-cover bg-zinc-900"
              />
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-rose-500">
                <Youtube className="h-8 w-8" />
              </div>
            )}

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-semibold tracking-tight text-zinc-100">
                  {channel.name}
                </h1>
                <span className="rounded-md border border-zinc-800 bg-zinc-900 px-2 py-0.5 font-mono text-xs text-zinc-400">
                  {channel.handle}
                </span>
              </div>

              <p className="mt-1 text-sm font-medium text-zinc-300">
                {channel.tagline}
              </p>

              <p className="mt-2 max-w-2xl text-xs leading-relaxed text-zinc-400">
                {channel.description}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-zinc-400">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-zinc-500" />
                  {channel.subscribersText}
                </span>
                <span>•</span>
                <span>Hosted by {channel.creator}</span>
                <span>•</span>
                <span className="font-mono text-[11px] text-zinc-500">
                  Source: {channel.source === 'live' ? 'Live YouTube Sync' : 'Cached Profile'} •{' '}
                  {formatFullDateTime(channel.lastFetchedAt)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-800 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span>Refresh Live Data</span>
            </button>
            <a
              href={channel.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-500"
            >
              <span>Subscribe on YouTube</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <section className="rounded-lg border border-zinc-800 bg-[#111113] p-5">
          <div className="flex items-center gap-2 border-b border-zinc-800/80 pb-3">
            <Gamepad2 className="h-4 w-4 text-rose-500" />
            <h2 className="text-sm font-semibold tracking-tight text-zinc-100">
              Featured Games & Content
            </h2>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {(channel.games || []).map((game) => (
              <span
                key={game}
                className="rounded-md border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs font-medium text-zinc-300"
              >
                {game}
              </span>
            ))}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-zinc-400">
            Includes Minecraft Bedrock automated farm tutorials, live stream code drops,
            competitive gameplay highlights, and creator journey Shorts.
          </p>
        </section>

        <section className="rounded-lg border border-zinc-800 bg-[#111113] p-5">
          <div className="flex items-center gap-2 border-b border-zinc-800/80 pb-3">
            <Video className="h-4 w-4 text-rose-500" />
            <h2 className="text-sm font-semibold tracking-tight text-zinc-100">
              Official Community Links
            </h2>
          </div>
          <div className="mt-3 space-y-2 text-xs">
            <a
              href={channel.socials?.youtube || channel.url}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-zinc-200 transition-colors hover:border-zinc-700 hover:bg-zinc-900"
            >
              <span>YouTube — {channel.handle}</span>
              <ExternalLink className="h-3.5 w-3.5 text-zinc-500" />
            </a>
            {channel.socials?.instagram && (
              <a
                href={channel.socials.instagram}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-zinc-200 transition-colors hover:border-zinc-700 hover:bg-zinc-900"
              >
                <span>Instagram — @doz_playz</span>
                <ExternalLink className="h-3.5 w-3.5 text-zinc-500" />
              </a>
            )}
          </div>
        </section>
      </div>

      {channel.recentVideos?.length > 0 && (
        <section className="rounded-lg border border-zinc-800 bg-[#111113] p-5">
          <h2 className="text-sm font-semibold tracking-tight text-zinc-100">
            Recent Uploads from {channel.name}
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {channel.recentVideos.map((vid) => (
              <a
                key={vid.id}
                href={vid.url}
                target="_blank"
                rel="noreferrer"
                className="group overflow-hidden rounded-md border border-zinc-800 bg-zinc-950 transition-colors hover:border-zinc-700"
              >
                <img
                  src={vid.thumbnail}
                  alt={vid.title}
                  className="aspect-video w-full object-cover"
                  loading="lazy"
                />
                <div className="p-2.5">
                  <p className="text-xs font-medium text-zinc-200 line-clamp-2 group-hover:text-white">
                    {vid.title}
                  </p>
                </div>
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
