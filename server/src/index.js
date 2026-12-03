import 'dotenv/config';
import http from 'http';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { Server as SocketIOServer } from 'socket.io';
import { connectDatabase } from './config/db.js';
import channelRoutes from './routes/channelRoutes.js';
import slotRoutes from './routes/slotRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

const PORT = Number(process.env.PORT) || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

const app = express();
const server = http.createServer(app);

const io = new SocketIOServer(server, {
  cors: {
    origin: [CLIENT_ORIGIN, 'http://localhost:5173', 'http://127.0.0.1:5173'],
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  },
});

app.set('io', io);

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(
  cors({
    origin: [CLIENT_ORIGIN, 'http://localhost:5173', 'http://127.0.0.1:5173'],
  })
);
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/channel', channelRoutes);
app.use('/api/slots', slotRoutes);
app.use('/api/admin', adminRoutes);

io.on('connection', (socket) => {
  const viewerCount = io.engine.clientsCount;
  io.emit('presence:count', { count: viewerCount });

  socket.on('admin:join', (secret) => {
    const expected = process.env.ADMIN_SECRET || 'admin';
    if (secret && secret === expected) {
      socket.join('admin');
      socket.emit('admin:joined', { ok: true });
    }
  });

  socket.on('disconnect', () => {
    io.emit('presence:count', { count: io.engine.clientsCount });
  });
});

await connectDatabase();

server.listen(PORT, () => {
  console.log(`[Server] Doz Playz Code Drops API listening on http://localhost:${PORT}`);
});
