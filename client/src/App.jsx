import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { api } from './lib/api';
import { socket } from './lib/socket';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { PageSkeleton } from './components/ui/SkeletonBlock';
import { GamingCursor } from './components/ui/GamingCursor';
import { ViewerProfileModal } from './components/ViewerProfileModal';
import { HowToJoinModal } from './components/HowToJoinModal';

const PROFILE_STORAGE_KEY = 'dozplayz_viewer_profile_v1';
const THEME_STORAGE_KEY = 'dozplayz_theme_v1';
const HOW_TO_SEEN_KEY = 'dozplayz_how_to_seen_v1';

function loadStoredTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function loadStoredProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return { name: '', email: '', contact: '', discordId: '' };
    const parsed = JSON.parse(raw);
    return {
      name: parsed.name || '',
      email: parsed.email || '',
      contact: parsed.contact || '',
      discordId: parsed.discordId || '',
    };
  } catch {
    return { name: '', email: '', contact: '', discordId: '' };
  }
}

// Code-split routes using React.lazy
const DropZonePage = lazy(() => import('./pages/DropZonePage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'));

export default function App() {
  const [channel, setChannel] = useState(null);
  const [channelLoading, setChannelLoading] = useState(true);
  const [refreshingChannel, setRefreshingChannel] = useState(false);
  const [viewerCount, setViewerCount] = useState(1);
  const [connected, setConnected] = useState(socket.connected);
  const [profile, setProfile] = useState(loadStoredProfile);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [profilePrompt, setProfilePrompt] = useState('');
  const [theme, setTheme] = useState(loadStoredTheme);
  const [howToOpen, setHowToOpen] = useState(() => {
    try {
      return !localStorage.getItem(HOW_TO_SEEN_KEY);
    } catch {
      return false;
    }
  });

  const handleCloseHowTo = () => {
    setHowToOpen(false);
    try {
      localStorage.setItem(HOW_TO_SEEN_KEY, '1');
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleSaveProfile = (nextProfile) => {
    setProfile(nextProfile);
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(nextProfile));
    } catch {
      // ignore storage errors
    }
    setProfilePrompt('');
  };

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === PROFILE_STORAGE_KEY) {
        setProfile(loadStoredProfile());
      } else if (e.key === THEME_STORAGE_KEY) {
        setTheme(loadStoredTheme());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const handleRequireProfile = () => {
    setProfilePrompt('Please fill your Name, Email, and Contact first to claim a slot.');
    setProfileModalOpen(true);
  };

  const fetchChannel = useCallback(async (force = false) => {
    if (force) setRefreshingChannel(true);
    try {
      const data = await api.getChannel(force);
      setChannel(data.channel);
    } catch (err) {
      console.error('Channel fetch failed:', err);
    } finally {
      setChannelLoading(false);
      setRefreshingChannel(false);
    }
  }, []);

  useEffect(() => {
    fetchChannel(false);
  }, [fetchChannel]);

  useEffect(() => {
    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);
    const onPresence = (payload) => {
      if (typeof payload?.count === 'number') {
        setViewerCount(payload.count);
      }
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('presence:count', onPresence);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('presence:count', onPresence);
    };
  }, []);

  return (
    <BrowserRouter>
      <div className="relative min-h-screen bg-[#09090b] text-zinc-100 flex flex-col overflow-x-hidden">
        <GamingCursor />

        {/* Gaming Arena Background (100vh object-fit) + Theme-Aware Overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-0 h-screen overflow-hidden"
        >
          <img
            src="/bg.webp"
            alt=""
            className={`h-screen w-full object-cover object-center ${
              theme === 'dark' ? 'opacity-75' : 'opacity-20'
            }`}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                theme === 'dark'
                  ? 'radial-gradient(ellipse 85% 50% at 50% 0%, rgba(225, 29, 72, 0.14), transparent 70%), linear-gradient(180deg, rgba(9, 9, 11, 0.45) 0%, rgba(9, 9, 11, 0.78) 55%, #09090b 100%)'
                  : 'radial-gradient(ellipse 85% 50% at 50% 0%, rgba(225, 29, 72, 0.08), transparent 70%), linear-gradient(180deg, rgba(228, 231, 236, 0.65) 0%, rgba(228, 231, 236, 0.88) 55%, #e4e7ec 100%)',
            }}
          />
        </div>

        <div className="relative z-10 flex min-h-screen flex-col">
          <Navbar
            viewerCount={viewerCount}
            connected={connected}
            channel={channel}
            profile={profile}
            theme={theme}
            onToggleTheme={toggleTheme}
            onOpenHowTo={() => setHowToOpen(true)}
            onOpenProfile={() => {
              setProfilePrompt('');
              setProfileModalOpen(true);
            }}
          />

          <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-19 pb-5 sm:px-6">
            <Suspense fallback={<PageSkeleton />}>
              <Routes>
                <Route
                  path="/"
                  element={
                    <DropZonePage
                      channel={channel}
                      channelLoading={channelLoading}
                      refreshingChannel={refreshingChannel}
                      onRefreshChannel={() => fetchChannel(true)}
                      connected={connected}
                      profile={profile}
                      onRequireProfile={handleRequireProfile}
                    />
                  }
                />
                <Route path="/admin" element={<AdminPage channel={channel} />} />
                <Route path="/terms" element={<TermsPage />} />
                <Route path="/privacy" element={<PrivacyPage />} />
              </Routes>
            </Suspense>
          </main>

          <ViewerProfileModal
            open={profileModalOpen}
            onClose={() => {
              setProfileModalOpen(false);
              setProfilePrompt('');
            }}
            profile={profile}
            onSave={handleSaveProfile}
            promptMessage={profilePrompt}
          />

          <HowToJoinModal open={howToOpen} onClose={handleCloseHowTo} />

          <Footer />
        </div>
      </div>
    </BrowserRouter>
  );
}
