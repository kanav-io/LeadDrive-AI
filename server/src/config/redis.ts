import IORedis from 'ioredis';

const redisUrl = process.env.REDIS_URL;

if (!redisUrl) {
  throw new Error('❌ REDIS_URL is missing from environment variables');
}

// 1. Define a global type to prevent TypeScript errors
const globalWithRedis = global as typeof globalThis & {
  __REDIS_INSTANCE__: IORedis;
};

let connection: IORedis;

// 2. Check if a connection already exists in the global scope
if (!globalWithRedis.__REDIS_INSTANCE__) {
  console.log('🔗 Establishing NEW Redis Connection...');

  connection = new IORedis(redisUrl, {
    // ⚡️ NETWORK FIXES
    family: 4,               // Force IPv4 (Critical for Render)
    keepAlive: 10000,        // Heartbeat every 10s to stop ECONNRESET
    connectTimeout: 20000,   // 20s timeout for slow starts

    // ⚡️ BULLMQ REQUIREMENTS
    maxRetriesPerRequest: null,

    // ⚡️ AUTO-RECONNECT STRATEGY (Slow down to stop crashing)
    retryStrategy: (times) => {
      const delay = Math.min(times * 200, 3000); // Wait up to 3 seconds
      return delay;
    },
    
    // ⚡️ CRITICAL: Handle "Reset" errors silently and retry
    reconnectOnError: (err) => {
      const targetError = 'ECONNRESET';
      if (err.message.includes(targetError)) {
        return true; // Return true to trigger a reconnect instead of a crash
      }
      return false;
    }
  });

  // Attach event listeners ONLY ONCE
  connection.on('connect', () => {
    console.log('✅ Redis Connected');
  });

  connection.on('error', (err) => {
    // 🤫 SILENCE THE NOISE: Don't log ECONNRESET or ETIMEDOUT
    if (!err.message.includes('ECONNRESET') && !err.message.includes('ETIMEDOUT')) {
      console.error('❌ Redis Error:', err.message);
    }
  });

  // Save to global scope
  globalWithRedis.__REDIS_INSTANCE__ = connection;

} else {
  // Reuse existing connection
  // console.log('♻️ Reusing existing Redis Connection');
  connection = globalWithRedis.__REDIS_INSTANCE__;
}

export default connection;