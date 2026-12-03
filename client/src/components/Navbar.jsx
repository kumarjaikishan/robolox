import { NavLink } from 'react-router-dom';
import { Radio, ShieldCheck, User } from 'lucide-react';

export function Navbar({
  viewerCount = 1,
  connected = false,
  channel = null,
  profile = null,
  onOpenProfile,
}) {
  const navLinkClass = ({ isActive }) =>
    `relative inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium tracking-wide transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 sm:px-3 ${
      isActive
        ? 'border-rose-500/40 bg-rose-500/10 text-white shadow-[0_0_12px_rgba(225,29,72,0.18)]'
        : 'border-transparent text-zinc-400 hover:border-zinc-800 hover:bg-zinc-900/80 hover:text-zinc-200'
    }`;

  return (
    <header className="fixed inset-x-0 top-0 z-30 border-b border-zinc-800/90 bg-[#09090b]/90 backdrop-blur-md">
      {/* Top crimson gaming HUD bar */}
      <div className="h-[2px] w-full bg-gradient-to-r from-rose-600 via-rose-500/80 to-zinc-800" />

      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:px-6">
        {/* Brand */}
        <div className="flex items-center min-w-0">
          <NavLink
            to="/"
            className="group flex items-center gap-2 text-xs font-semibold tracking-tight text-zinc-100 sm:gap-2.5 sm:text-sm"
          >
            {channel?.avatarUrl ? (
              <img
                src={channel.avatarUrl}
                alt={channel.name || 'Doz Playz'}
                className="h-8 w-8 shrink-0 rounded-full border-2 border-rose-500/60 object-cover bg-zinc-900 shadow-[0_0_12px_rgba(225,29,72,0.25)] transition-transform duration-150 group-hover:scale-105"
              />
            ) : (
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-rose-500/50 bg-rose-600 font-display text-xs font-bold text-white shadow-[0_0_12px_rgba(225,29,72,0.3)]">
                DP
              </span>
            )}
            <div className="flex flex-col min-w-0 leading-tight">
              <span className="font-display text-sm font-bold tracking-wide text-zinc-100 truncate sm:text-base">
                Doz Playz
              </span>
              <span className="hidden font-mono text-[10px] uppercase tracking-wider text-rose-400/90 sm:block">
                Live Code Drops
              </span>
            </div>
          </NavLink>
        </div>

        {/* Navigation */}
        <nav className="flex items-center gap-1 rounded-lg border border-zinc-800/80 bg-zinc-950/70 p-1">
          <NavLink to="/" end className={navLinkClass}>
            <Radio className="h-3.5 w-3.5 text-rose-400" />
            <span className="hidden sm:inline font-display">Drop Zone</span>
            <span className="sm:hidden font-display">Drop</span>
          </NavLink>
          <NavLink to="/admin" className={navLinkClass}>
            <ShieldCheck className="h-3.5 w-3.5" />
            <span className="font-display">Admin</span>
          </NavLink>
        </nav>

        {/* Profile & Live Viewer Count */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {onOpenProfile && (
            <button
              type="button"
              onClick={onOpenProfile}
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900/80 px-2.5 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-rose-500/40 hover:bg-zinc-800 hover:text-white active:scale-[0.98]"
              title={profile?.name ? 'Edit your contact profile' : 'Add your contact details'}
            >
              <User className="h-3.5 w-3.5 shrink-0 text-rose-400" />
              <span className="max-w-[72px] truncate sm:max-w-[110px]">
                {profile?.name || 'Profile'}
              </span>
            </button>
          )}

          <span
            className="hidden items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-950/80 px-2.5 py-1.5 font-mono text-[11px] tabular-nums text-zinc-300 sm:inline-flex"
            title={connected ? 'Connected live' : 'Reconnecting...'}
          >
            <span className="relative flex h-2 w-2">
              {connected && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              )}
              <span
                className={`relative inline-flex h-2 w-2 rounded-full ${
                  connected ? 'bg-emerald-400' : 'bg-rose-500'
                }`}
              />
            </span>
            <span>{viewerCount} online</span>
          </span>
        </div>
      </div>
    </header>
  );
}
