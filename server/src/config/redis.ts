import IORedis from 'ioredis';

const redisUrl = process.env.REDIS_URL;

if (!redisUrl) {
  throw new Error('❌ REDIS_URL is missing from environment variables');
}

// Automatically detect if the URL is secure (rediss://) or internal (redis://)
const isTls = redisUrl.startsWith('rediss://');

console.log(`🔗 Redis connecting via ${isTls ? 'TLS' : 'Internal TCP'}...`);

const connection = new IORedis(redisUrl, {
  // 1. Critical for Render Internal Network (Fixes ETIMEDOUT)
  family: 4, 

  // 2. Critical for BullMQ
  maxRetriesPerRequest: null,

  // 3. Network Stability Settings
  connectTimeout: 20000, // 20 seconds
  keepAlive: 10000,      // Ping every 10s to stop ECONNRESET
  
  // 4. TLS Configuration
  // If isTls is false (internal link), this stays undefined
  tls: isTls ? { rejectUnauthorized: false } : undefined,

  // 5. Aggressive Retry Strategy
  retryStrategy: (times) => Math.min(times * 100, 3000),
});

connection.on('connect', () => {
  console.log('✅ Redis Connected Successfully');
});

connection.on('error', (err : any) => {
  // Filter out temporary network glitches from logs
  if (err.code !== 'ECONNRESET' && err.code !== 'ETIMEDOUT') {
    console.error('Redis Connection Error:', err.message);
  }
});

export default connection;