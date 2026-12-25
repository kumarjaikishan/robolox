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
      <section className="neu-card rounded-xl p-5 sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            {channel.avatarUrl ? (
              <div className="neu-avatar-frame h-16 w-16 shrink-0 rounded-lg">
                <img
                  src={channel.avatarUrl}
                  alt={channel.name}
                  className="h-full w-full rounded-md object-cover"
                />
              </div>
            ) : (
              <div className="neu-avatar-frame flex h-16 w-16 shrink-0 items-center justify-center rounded-lg text-rose-500">
                <div className="neu-avatar-inner flex h-full w-full items-center justify-center rounded-md">
                  <Youtube className="h-8 w-8" />
                </div>
              </div>
            )}

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-xl font-bold tracking-tight neu-text-primary">
                  {channel.name}
                </h1>
                <span className="neu-badge rounded-lg px-2 py-0.5 font-mono text-xs">
                  {channel.handle}
                </span>
              </div>

              <p className="mt-1 text-sm font-semibold neu-text-primary">
                {channel.tagline}
              </p>

              <p className="mt-2 max-w-2xl text-xs leading-relaxed neu-text-secondary">
                {channel.description}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-3 text-xs neu-text-secondary">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 neu-text-muted" />
                  {channel.subscribersText}
                </span>
                <span>•</span>
                <span>Hosted by {channel.creator}</span>
                <span>•</span>
                <span className="font-mono text-[11px] neu-text-muted">
                  Source: {channel.source === 'live' ? 'Live YouTube Sync' : 'Cached Profile'} •{' '}
                  {formatFullDateTime(channel.lastFetchedAt)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              className="neu-btn inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold"
            >
              <RefreshCw className={`h-3.5 w-3.5 neu-text-muted ${refreshing ? 'animate-spin' : ''}`} />
              <span>Refresh Live Data</span>
            </button>
            <a
              href={channel.url}
              target="_blank"
              rel="noreferrer"
              className="neu-btn-primary inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold"
            >
              <span>Subscribe on YouTube</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <section className="neu-card rounded-xl p-5">
          <div className="neu-divider-b flex items-center gap-2 pb-3">
            <Gamepad2 className="h-4 w-4 neu-text-no" />
            <h2 className="font-display text-sm font-bold tracking-tight neu-text-primary">
              Featured Games &amp; Content
            </h2>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {(channel.games || []).map((game) => (
              <span
                key={game}
                className="neu-badge-raised rounded-lg px-3 py-1.5 text-xs font-medium"
              >
                {game}
              </span>
            ))}
          </div>
          <p className="mt-3 text-xs leading-relaxed neu-text-secondary">
            Includes Minecraft Bedrock automated farm tutorials, live stream code drops,
            competitive gameplay highlights, and creator journey Shorts.
          </p>
        </section>

        <section className="neu-card rounded-xl p-5">
          <div className="neu-divider-b flex items-center gap-2 pb-3">
            <Video className="h-4 w-4 neu-text-no" />
            <h2 className="font-display text-sm font-bold tracking-tight neu-text-primary">
              Official Community Links
            </h2>
          </div>
          <div className="mt-3 space-y-2.5 text-xs">
            <a
              href={channel.socials?.youtube || channel.url}
              target="_blank"
              rel="noreferrer"
              className="neu-card-link flex items-center justify-between rounded-md px-3.5 py-2.5 font-medium neu-text-primary"
            >
              <span>YouTube — {channel.handle}</span>
              <ExternalLink className="h-3.5 w-3.5 neu-text-muted" />
            </a>
            {channel.socials?.instagram && (
              <a
                href={channel.socials.instagram}
                target="_blank"
                rel="noreferrer"
                className="neu-card-link flex items-center justify-between rounded-md px-3.5 py-2.5 font-medium neu-text-primary"
              >
                <span>Instagram — @doz_playz</span>
                <ExternalLink className="h-3.5 w-3.5 neu-text-muted" />
              </a>
            )}
          </div>
        </section>
      </div>

      {channel.recentVideos?.length > 0 && (
        <section className="neu-card rounded-xl p-5">
          <h2 className="font-display text-sm font-bold tracking-tight neu-text-primary">
            Recent Uploads from {channel.name}
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {channel.recentVideos.map((vid) => (
              <a
                key={vid.id}
                href={vid.url}
                target="_blank"
                rel="noreferrer"
                className="neu-card-link group overflow-hidden rounded-lg"
              >
                <img
                  src={vid.thumbnail}
                  alt={vid.title}
                  className="aspect-video w-full object-cover"
                  loading="lazy"
                />
                <div className="p-2.5">
                  <p className="text-xs font-medium neu-text-primary line-clamp-2 group-hover:opacity-85">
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
