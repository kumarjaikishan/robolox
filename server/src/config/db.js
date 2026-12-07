import mongoose from 'mongoose';

let memoryServer = null;

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/dozplayz_drops';

  try {
    await mongoose.connect(uri, {
      maxPoolSize: 20,
      minPoolSize: 2,
      maxIdleTimeMS: 30000,
      socketTimeoutMS: 45000,
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`[DB] Connected to MongoDB: ${uri}`);
    return { mode: 'mongodb', uri };
  } catch (err) {
    console.warn(`[DB] Local MongoDB unavailable (${err.message}). Starting in-memory MongoDB...`);
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    const memUri = memoryServer.getUri();
    await mongoose.connect(memUri);
    console.log('[DB] Connected to in-memory MongoDB instance');
    return { mode: 'memory', uri: memUri };
  }
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
  }
}
