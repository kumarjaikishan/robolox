import { ExternalLink, Gamepad2, RefreshCw, Users, Video, Youtube } from 'lucide-react';
import { formatFullDateTime } from '../lib/formatters';
import { Modal } from './ui/Modal';

export function ChannelInfoModal({ open, onClose, channel, refreshing, onRefresh }) {
  if (!channel) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`${channel.name} (${channel.handle})`}
      subtitle={`Hosted by ${channel.creator} • ${channel.subscribersText}`}
      maxWidth="max-w-3xl"
    >
      <div className="space-y-4">
        {/* Top Channel Overview */}
        <div className="neu-inset-sm flex flex-col gap-4 rounded-lg p-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3.5">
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
                  <Youtube className="h-7 w-7" />
                </div>
              </div>
            )}

            <div>
              <p className="text-sm font-semibold neu-text-primary">{channel.tagline}</p>
              <p className="mt-1.5 text-xs leading-relaxed neu-text-secondary">
                {channel.description}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs neu-text-secondary">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 neu-text-muted" />
                  {channel.subscribersText}
                </span>
                <span>•</span>
                <span className="font-mono text-[11px] neu-text-muted">
                  {channel.source === 'live' ? 'Live YouTube Sync' : 'Cached Profile'} •{' '}
                  {formatFullDateTime(channel.lastFetchedAt)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                disabled={refreshing}
                className="neu-btn inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold"
              >
                <RefreshCw className={`h-3.5 w-3.5 neu-text-muted ${refreshing ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            )}
            <a
              href={channel.url}
              target="_blank"
              rel="noreferrer"
              className="neu-btn-primary inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold"
            >
              <span>Subscribe</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Games & Community Links */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="neu-inset-sm rounded-lg p-4">
            <div className="neu-divider-b flex items-center gap-2 pb-2.5">
              <Gamepad2 className="h-4 w-4 neu-text-no" />
              <h3 className="text-xs font-semibold uppercase tracking-wider neu-text-primary">
                Featured Games &amp; Content
              </h3>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {(channel.games || []).map((game) => (
                <span
                  key={game}
                  className="neu-badge-raised rounded-lg px-2.5 py-1 text-xs font-medium"
                >
                  {game}
                </span>
              ))}
            </div>
            <p className="mt-3 text-xs leading-relaxed neu-text-secondary">
              Minecraft Bedrock automated farm tutorials, live stream code drops,
              competitive gameplay highlights, and creator journey Shorts.
            </p>
          </div>

          <div className="neu-inset-sm rounded-lg p-4">
            <div className="neu-divider-b flex items-center gap-2 pb-2.5">
              <Video className="h-4 w-4 neu-text-no" />
              <h3 className="text-xs font-semibold uppercase tracking-wider neu-text-primary">
                Official Community Links
              </h3>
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
          </div>
        </div>

        {/* Recent Uploads */}
        {channel.recentVideos?.length > 0 && (
          <div className="neu-inset-sm rounded-lg p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider neu-text-primary">
              Recent Uploads from {channel.name}
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {channel.recentVideos.map((vid) => (
                <a
                  key={vid.id}
                  href={vid.url}
                  target="_blank"
                  rel="noreferrer"
                  className="neu-card-link group flex items-center gap-3 overflow-hidden rounded-md p-2"
                >
                  <img
                    src={vid.thumbnail}
                    alt={vid.title}
                    className="h-14 w-24 shrink-0 rounded-lg object-cover"
                    loading="lazy"
                  />
                  <p className="text-xs font-medium neu-text-primary line-clamp-2 group-hover:opacity-85">
                    {vid.title}
                  </p>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
