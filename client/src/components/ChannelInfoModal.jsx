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
        <div className="flex flex-col gap-4 rounded-lg border border-zinc-800/80 bg-zinc-950/60 p-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3.5">
            {channel.avatarUrl ? (
              <img
                src={channel.avatarUrl}
                alt={channel.name}
                className="h-14 w-14 shrink-0 rounded-full border border-zinc-800 object-cover bg-zinc-900"
              />
            ) : (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-zinc-800 bg-zinc-900 text-rose-500">
                <Youtube className="h-7 w-7" />
              </div>
            )}

            <div>
              <p className="text-sm font-medium text-zinc-200">{channel.tagline}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                {channel.description}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs text-zinc-400">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-zinc-500" />
                  {channel.subscribersText}
                </span>
                <span>•</span>
                <span className="font-mono text-[11px] text-zinc-500">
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
                className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-800 disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            )}
            <a
              href={channel.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-rose-500"
            >
              <span>Subscribe</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Games & Community Links */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-zinc-800/80 bg-zinc-950/60 p-4">
            <div className="flex items-center gap-2 border-b border-zinc-800/80 pb-2.5">
              <Gamepad2 className="h-4 w-4 text-rose-500" />
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-200">
                Featured Games & Content
              </h3>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {(channel.games || []).map((game) => (
                <span
                  key={game}
                  className="rounded-md border border-zinc-800 bg-[#111113] px-2.5 py-1 text-xs font-medium text-zinc-300"
                >
                  {game}
                </span>
              ))}
            </div>
            <p className="mt-3 text-xs leading-relaxed text-zinc-400">
              Minecraft Bedrock automated farm tutorials, live stream code drops,
              competitive gameplay highlights, and creator journey Shorts.
            </p>
          </div>

          <div className="rounded-lg border border-zinc-800/80 bg-zinc-950/60 p-4">
            <div className="flex items-center gap-2 border-b border-zinc-800/80 pb-2.5">
              <Video className="h-4 w-4 text-rose-500" />
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-200">
                Official Community Links
              </h3>
            </div>
            <div className="mt-3 space-y-2 text-xs">
              <a
                href={channel.socials?.youtube || channel.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-md border border-zinc-800 bg-[#111113] px-3 py-2 text-zinc-200 transition-colors hover:border-zinc-700 hover:bg-zinc-900"
              >
                <span>YouTube — {channel.handle}</span>
                <ExternalLink className="h-3.5 w-3.5 text-zinc-500" />
              </a>
              {channel.socials?.instagram && (
                <a
                  href={channel.socials.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-md border border-zinc-800 bg-[#111113] px-3 py-2 text-zinc-200 transition-colors hover:border-zinc-700 hover:bg-zinc-900"
                >
                  <span>Instagram — @doz_playz</span>
                  <ExternalLink className="h-3.5 w-3.5 text-zinc-500" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Recent Uploads */}
        {channel.recentVideos?.length > 0 && (
          <div className="rounded-lg border border-zinc-800/80 bg-zinc-950/60 p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-200">
              Recent Uploads from {channel.name}
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {channel.recentVideos.map((vid) => (
                <a
                  key={vid.id}
                  href={vid.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center gap-3 overflow-hidden rounded-md border border-zinc-800 bg-[#111113] p-2 transition-colors hover:border-zinc-700"
                >
                  <img
                    src={vid.thumbnail}
                    alt={vid.title}
                    className="h-14 w-24 shrink-0 rounded object-cover"
                    loading="lazy"
                  />
                  <p className="text-xs font-medium text-zinc-200 line-clamp-2 group-hover:text-white">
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
