import { NavLink } from 'react-router-dom';
import { HelpCircle, Moon, Sun, User, Users } from 'lucide-react';

export function Navbar({
  viewerCount = 1,
  connected = false,
  profile = null,
  theme = 'light',
  onToggleTheme,
  onOpenHowTo,
  onOpenProfile,
}) {
  return (
    <header className="neu-header fixed inset-x-0 top-0 z-30">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:px-6">
        {/* Left: Brand */}
        <div className="flex items-center min-w-0">
          <NavLink
            to="/"
            className="group flex items-center gap-2.5 text-xs font-semibold tracking-tight sm:text-sm"
          >
            <span className="neu-brand-mark flex h-9 w-9 shrink-0 items-center justify-center rounded-md font-display text-xs font-bold tracking-wider transition-transform duration-150 group-hover:scale-105">
              DZ
            </span>
            <div className="flex flex-col min-w-0 leading-tight">
              <span className="font-display text-sm font-bold tracking-wide neu-text-primary truncate sm:text-base">
                DropZone
              </span>
              <span className="font-mono text-[10px] tracking-wider neu-text-no">
                by Webnex Labs
              </span>
            </div>
          </NavLink>
        </div>

        {/* Right: Guide, Neumorphic Theme Rocker, Profile & Live Viewer Count */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {onOpenHowTo && (
            <button
              type="button"
              onClick={onOpenHowTo}
              aria-label="How to participate"
              title="How to participate"
              className="neu-btn inline-flex items-center gap-1.5 rounded-md p-2 text-xs font-semibold neu-text-secondary sm:px-3"
            >
              <HelpCircle className="h-3.5 w-3.5 neu-text-no" />
              <span className="hidden sm:inline">Guide</span>
            </button>
          )}

          {onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="neu-theme-toggle inline-flex h-8 w-[54px] shrink-0 items-center rounded-full p-1 cursor-pointer"
            >
              <span className="neu-theme-thumb flex h-6 w-6 items-center justify-center rounded-full">
                {theme === 'dark' ? (
                  <Moon className="h-3.5 w-3.5" />
                ) : (
                  <Sun className="h-3.5 w-3.5 neu-text-amber" />
                )}
              </span>
            </button>
          )}

          {onOpenProfile && (
            <button
              type="button"
              onClick={onOpenProfile}
              className="neu-btn inline-flex items-center gap-1.5 rounded-md px-2.5 py-2 text-xs font-semibold neu-text-primary sm:px-3"
              title={profile?.name ? 'Edit your contact profile' : 'Add your contact details'}
            >
              <User className="h-3.5 w-3.5 shrink-0 neu-text-no" />
              <span className="max-w-[64px] truncate sm:max-w-[110px]">
                {profile?.name || 'Profile'}
              </span>
            </button>
          )}

          <span
            className="neu-inset-sm inline-flex items-center gap-1.5 rounded-md px-2.5 py-2 font-mono text-[11px] font-semibold tabular-nums neu-text-secondary sm:px-3"
            title={connected ? 'Connected live' : 'Reconnecting...'}
          >
            <span className="relative flex h-2 w-2">
              {connected && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              )}
              <span
                className={`relative inline-flex h-2 w-2 rounded-full ${
                  connected ? 'bg-emerald-500' : 'bg-rose-500'
                }`}
              />
            </span>
            <Users className="h-3.5 w-3.5 neu-text-muted sm:hidden" />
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
