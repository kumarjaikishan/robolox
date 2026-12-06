import { NavLink } from 'react-router-dom';
import { HelpCircle, Moon, Sun, User, Users } from 'lucide-react';

export function Navbar({
  viewerCount = 1,
  connected = false,
  profile = null,
  theme = 'dark',
  onToggleTheme,
  onOpenHowTo,
  onOpenProfile,
}) {
  return (
    <header className="fixed inset-x-0 top-0 z-30 border-b border-zinc-800/90 bg-[#09090b]/90 backdrop-blur-md">
      {/* Top crimson gaming HUD bar */}
      <div className="h-[2px] w-full bg-gradient-to-r from-rose-600 via-rose-500/80 to-zinc-800" />

      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:px-6">
        {/* Left: Brand */}
        <div className="flex items-center min-w-0">
          <NavLink
            to="/"
            className="group flex items-center gap-2 text-xs font-semibold tracking-tight text-zinc-100 sm:gap-2.5 sm:text-sm"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-rose-500/50 bg-rose-600 font-display text-xs font-bold text-white shadow-[0_0_12px_rgba(225,29,72,0.3)] transition-transform duration-150 group-hover:scale-105">
              DZ
            </span>
            <div className="flex flex-col min-w-0 leading-tight">
              <span className="font-display text-sm font-bold tracking-wide text-zinc-100 truncate sm:text-base">
                DropZone
              </span>
              <span className="font-mono text-[10px] tracking-wider text-rose-400/90">
                by Webnex Labs
              </span>
            </div>
          </NavLink>
        </div>

        {/* Right: Guide, Theme Toggle, Profile & Live Viewer Count */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {onOpenHowTo && (
            <button
              type="button"
              onClick={onOpenHowTo}
              aria-label="How to participate"
              title="How to participate"
              className="inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-900/80 p-1.5 text-zinc-300 transition-colors hover:border-rose-500/40 hover:bg-zinc-800 hover:text-white active:scale-[0.98] sm:px-2.5"
            >
              <HelpCircle className="h-3.5 w-3.5 text-rose-400" />
              <span className="hidden text-xs font-medium sm:inline">Guide</span>
            </button>
          )}

          {onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center justify-center rounded-md border border-zinc-800 bg-zinc-900/80 p-1.5 text-zinc-300 transition-colors hover:border-rose-500/40 hover:bg-zinc-800 hover:text-white active:scale-[0.98]"
            >
              {theme === 'dark' ? (
                <Sun className="h-3.5 w-3.5 text-amber-400" />
              ) : (
                <Moon className="h-3.5 w-3.5 text-zinc-700" />
              )}
            </button>
          )}

          {onOpenProfile && (
            <button
              type="button"
              onClick={onOpenProfile}
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900/80 px-2 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-rose-500/40 hover:bg-zinc-800 hover:text-white active:scale-[0.98] sm:px-2.5"
              title={profile?.name ? 'Edit your contact profile' : 'Add your contact details'}
            >
              <User className="h-3.5 w-3.5 shrink-0 text-rose-400" />
              <span className="max-w-[68px] truncate sm:max-w-[110px]">
                {profile?.name || 'Profile'}
              </span>
            </button>
          )}

          <span
            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-950/80 px-2 py-1.5 font-mono text-[11px] tabular-nums text-zinc-300 sm:px-2.5"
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
            <Users className="h-3.5 w-3.5 text-zinc-400 sm:hidden" />
            <span>
              {viewerCount}
              <span className="hidden sm:inline"> online</span>
            </span>
          </span>
        </div>
      </div>
    </header>
  );
}
