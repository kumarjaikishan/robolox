import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { NavLink } from 'react-router-dom';
import { Menu, Moon, Radio, ShieldCheck, Sun, User, X } from 'lucide-react';

export function Navbar({
  viewerCount = 1,
  connected = false,
  channel = null,
  profile = null,
  theme = 'dark',
  onToggleTheme,
  onOpenProfile,
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [drawerOpen]);

  const navLinkClass = ({ isActive }) =>
    `relative inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium tracking-wide transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 sm:px-3 ${
      isActive
        ? 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-white shadow-[0_0_12px_rgba(225,29,72,0.18)]'
        : 'border-transparent text-zinc-600 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-800 hover:bg-zinc-200/70 dark:hover:bg-zinc-900/80 hover:text-zinc-900 dark:hover:text-zinc-200'
    }`;

  const mobileNavLinkClass = ({ isActive }) =>
    `flex items-center gap-2.5 rounded-md border px-3.5 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-white'
        : 'border-zinc-200 dark:border-zinc-800/60 bg-zinc-100 dark:bg-zinc-950/60 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-900 hover:text-zinc-950 dark:hover:text-white'
    }`;

  return (
    <header className="fixed inset-x-0 top-0 z-30 border-b border-zinc-800/90 bg-[#09090b]/90 backdrop-blur-md">
      {/* Top crimson gaming HUD bar */}
      <div className="h-[2px] w-full bg-gradient-to-r from-rose-600 via-rose-500/80 to-zinc-800" />

      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:px-6">
        {/* Left: Mobile Hamburger + Brand */}
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            className="inline-flex items-center justify-center rounded-md border border-zinc-800 bg-zinc-900/80 p-1.5 text-zinc-300 transition-colors hover:border-rose-500/40 hover:text-white sm:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>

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

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-1 rounded-lg border border-zinc-800/80 bg-zinc-950/70 p-1 sm:flex">
          <NavLink to="/" end className={navLinkClass}>
            <Radio className="h-3.5 w-3.5 text-rose-400" />
            <span className="font-display">Drop Zone</span>
          </NavLink>
          <NavLink to="/admin" className={navLinkClass}>
            <ShieldCheck className="h-3.5 w-3.5" />
            <span className="font-display">Admin</span>
          </NavLink>
        </nav>

        {/* Right: Theme Toggle, Profile & Live Viewer Count */}
        <div className="flex items-center gap-1.5 sm:gap-2">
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
            <span>{viewerCount} online</span>
          </span>
        </div>
      </div>

      {/* Mobile Left-to-Right Slide-In Drawer */}
      {drawerOpen &&
        createPortal(
          <div className="fixed inset-0 z-50 flex sm:hidden" role="dialog" aria-modal="true">
            <div
              className="fixed inset-0 bg-black/75 backdrop-blur-xs"
              onClick={() => setDrawerOpen(false)}
            />

            <aside className="animate-slide-left relative z-10 flex h-full w-72 max-w-[82vw] flex-col border-r border-zinc-800 bg-[#0d0d10] text-zinc-100 shadow-xl">
              <div className="h-[2px] w-full bg-gradient-to-r from-rose-600 via-rose-500 to-zinc-800" />

              <div className="flex items-center justify-between border-b border-zinc-800/80 px-4 py-3.5">
                <div className="flex items-center gap-2.5">
                  {channel?.avatarUrl ? (
                    <img
                      src={channel.avatarUrl}
                      alt={channel.name || 'Doz Playz'}
                      className="h-8 w-8 rounded-full border-2 border-rose-500/60 object-cover bg-zinc-900"
                    />
                  ) : (
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-600 font-display text-xs font-bold text-white">
                      DP
                    </span>
                  )}
                  <div className="leading-tight">
                    <p className="font-display text-sm font-bold text-zinc-100">Doz Playz</p>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-rose-400">
                      Live Code Drops
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close navigation menu"
                  className="rounded-md border border-zinc-800 bg-zinc-900 p-1.5 text-zinc-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <nav className="flex-1 space-y-2 p-4">
                <NavLink
                  to="/"
                  end
                  onClick={() => setDrawerOpen(false)}
                  className={mobileNavLinkClass}
                >
                  <Radio className="h-4 w-4 text-rose-400" />
                  <span className="font-display">Drop Zone</span>
                </NavLink>
                <NavLink
                  to="/admin"
                  onClick={() => setDrawerOpen(false)}
                  className={mobileNavLinkClass}
                >
                  <ShieldCheck className="h-4 w-4 text-zinc-400" />
                  <span className="font-display">Admin</span>
                </NavLink>
              </nav>

              <div className="border-t border-zinc-800/80 px-4 py-3 text-xs text-zinc-400">
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span>Server Status</span>
                  <span className={connected ? 'text-emerald-400' : 'text-rose-400'}>
                    {connected ? `${viewerCount} online` : 'Reconnecting...'}
                  </span>
                </div>
              </div>
            </aside>
          </div>,
          document.body
        )}
    </header>
  );
}
