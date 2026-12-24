import 'dotenv/config';
import http from 'http';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { Server as SocketIOServer } from 'socket.io';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import channelRoutes from './routes/channelRoutes.js';
import slotRoutes from './routes/slotRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { apiGeneralLimiter } from './middleware/rateLimiter.js';

const PORT = Number(process.env.PORT) || 5009;
const ALLOWED_ORIGINS = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://doz.battlefiesta.in',
  'https://doz.battlefiesta.in',
];

const app = express();
app.set('trust proxy', 1); // Respect X-Forwarded-For behind Nginx reverse proxy
const server = http.createServer(app);

const io = new SocketIOServer(server, {
  pingInterval: 10000,
  pingTimeout: 5000,
  cors: {
    origin: ALLOWED_ORIGINS,
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  },
});

app.set('io', io);

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(
  cors({
    origin: ALLOWED_ORIGINS,
  })
);
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api', apiGeneralLimiter);
app.use('/api/channel', channelRoutes);
app.use('/api/slots', slotRoutes);
app.use('/api/admin', adminRoutes);

const typingUsers = new Map(); // socket.id -> { slotId, name, timer }

function getTypingPayload() {
  return {
    typers: Array.from(typingUsers.entries()).map(([id, u]) => ({
      id,
      slotId: u.slotId,
      name: u.name,
    })),
  };
}

function broadcastTypingUsers() {
  io.emit('typing:users', getTypingPayload());
}

function broadcastPresenceCount() {
  io.emit('presence:count', { count: io.of('/').sockets.size });
}

io.on('connection', (socket) => {
  broadcastPresenceCount();
  socket.emit('typing:users', getTypingPayload());

  socket.on('admin:join', (secret) => {
    if (secret && secret === 'kishan') {
      socket.join('admin');
      socket.emit('admin:joined', { ok: true });
    }
  });

  socket.on('code:typing', ({ slotId, name, typing } = {}) => {
    const cleanName = typeof name === 'string' ? name.trim().slice(0, 40) : '';
    const cleanSlotId = typeof slotId === 'string' ? slotId : '';
    const existing = typingUsers.get(socket.id);
    if (existing?.timer) clearTimeout(existing.timer);

    if (!typing || !cleanName || !cleanSlotId) {
      if (typingUsers.delete(socket.id)) {
        broadcastTypingUsers();
      }
      return;
    }

    const timer = setTimeout(() => {
      if (typingUsers.delete(socket.id)) {
        broadcastTypingUsers();
      }
    }, 3000);

    typingUsers.set(socket.id, { slotId: cleanSlotId, name: cleanName, timer });
    broadcastTypingUsers();
  });

  socket.on('disconnect', () => {
    const existing = typingUsers.get(socket.id);
    if (existing?.timer) clearTimeout(existing.timer);
    if (typingUsers.delete(socket.id)) {
      broadcastTypingUsers();
    }
    broadcastPresenceCount();
  });
});

await connectDatabase();

server.listen(PORT, () => {
  console.log(`[Server] Doz Playz Code Drops API listening on http://localhost:${PORT}`);
});

async function shutdown(signal) {
  console.log(`[Server] ${signal} received. Closing HTTP server & database...`);
  server.close(async () => {
    await disconnectDatabase();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
