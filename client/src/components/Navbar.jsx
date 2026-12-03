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
    `inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
      isActive
        ? 'bg-zinc-800 text-zinc-100'
        : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-800/80 bg-[#09090b]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <NavLink
            to="/"
            className="flex items-center gap-2.5 text-sm font-semibold tracking-tight text-zinc-100"
          >
            {channel?.avatarUrl ? (
              <img
                src={channel.avatarUrl}
                alt={channel.name || 'Doz Playz'}
                className="h-7 w-7 rounded-full border border-zinc-800 object-cover bg-zinc-900"
              />
            ) : (
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-rose-600 text-xs font-bold text-white">
                DP
              </span>
            )}
            <span>Doz Playz</span>
          </NavLink>
          <span className="hidden text-xs text-zinc-600 sm:inline">/</span>
          <span className="hidden text-xs text-zinc-400 sm:inline">Live Code Drops</span>
        </div>

        <nav className="flex items-center gap-1">
          <NavLink to="/" end className={navLinkClass}>
            <Radio className="h-3.5 w-3.5" />
            <span>Drop Zone</span>
          </NavLink>
          <NavLink to="/admin" className={navLinkClass}>
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Admin</span>
          </NavLink>
        </nav>

        <div className="flex items-center gap-2">
          {onOpenProfile && (
            <button
              type="button"
              onClick={onOpenProfile}
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900/70 px-2.5 py-1 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-800 hover:text-white active:scale-[0.98]"
              title={profile?.name ? 'Edit your contact profile' : 'Add your contact details'}
            >
              <User className="h-3.5 w-3.5 text-rose-400" />
              <span className="max-w-[110px] truncate">
                {profile?.name || 'Add Details'}
              </span>
            </button>
          )}

          <span
            className="hidden items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900/70 px-2.5 py-1 text-xs tabular-nums text-zinc-300 sm:inline-flex"
            title={connected ? 'Connected to Socket.IO' : 'Reconnecting...'}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                connected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
              }`}
            />
            {viewerCount} online
          </span>
        </div>
      </div>
    </header>
  );
}
