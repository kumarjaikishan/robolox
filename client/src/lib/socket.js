import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_API_URL || '';

export const socket = io(SOCKET_URL, {
  autoConnect: true,
  transports: ['websocket', 'polling'],
});

if (typeof window !== 'undefined') {
  const handleTabClose = () => {
    if (socket.connected) {
      socket.disconnect();
    }
  };
  window.addEventListener('pagehide', handleTabClose);
  window.addEventListener('beforeunload', handleTabClose);
}
