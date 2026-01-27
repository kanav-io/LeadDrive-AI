import IORedis from 'ioredis';

const redisUrl = process.env.REDIS_URL;

if (!redisUrl) {
  throw new Error('❌ REDIS_URL is missing from environment variables');
}

// Global type definition to ensure true singleton across hot-reloads
const globalWithRedis = global as typeof globalThis & {
  __REDIS_INSTANCE__: IORedis;
  __REDIS_CONNECTED_ONCE__: boolean;
};

let connection: IORedis;

if (!globalWithRedis.__REDIS_INSTANCE__) {
  // console.log('🔗 Initializing Redis Singleton...'); // Commented out to reduce noise

  connection = new IORedis(redisUrl, {
    family: 4,               // Force IPv4
    keepAlive: 10000,        // Heartbeat
    connectTimeout: 20000,
    maxRetriesPerRequest: null,
    
    // Slow retry strategy
    retryStrategy: (times) => Math.min(times * 200, 3000),
    
    // Auto-reconnect on ECONNRESET without throwing
    reconnectOnError: (err) => {
      const targetError = 'ECONNRESET';
      if (err.message.includes(targetError)) {
        return true;
      }
      return false;
    }
  });

  // ⚡️ FIX: Only log "Connected" if it's the very first time
  connection.on('connect', () => {
    if (!globalWithRedis.__REDIS_CONNECTED_ONCE__) {
      console.log('✅ Redis Connected');
      globalWithRedis.__REDIS_CONNECTED_ONCE__ = true;
    }
  });

  // Silence errors
  connection.on('error', (err) => {
    if (!err.message.includes('ECONNRESET') && !err.message.includes('ETIMEDOUT')) {
      console.error('❌ Redis Error:', err.message);
    }
  });

  globalWithRedis.__REDIS_INSTANCE__ = connection;

} else {
  connection = globalWithRedis.__REDIS_INSTANCE__;
}

export default connection;