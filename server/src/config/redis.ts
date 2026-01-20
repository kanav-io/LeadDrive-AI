import IORedis from 'ioredis';

let connection: IORedis;

// 1. Check if we have a Cloud URL (Render/Upstash)
if (process.env.REDIS_URL) {
  console.log('🔗 Connecting to Cloud Redis...');
  connection = new IORedis(process.env.REDIS_URL, {
    maxRetriesPerRequest: null, // Critical for BullMQ
    retryStrategy: (times) => Math.min(times * 50, 2000),
    // TLS is required for Upstash (rediss://)
    tls: {
      rejectUnauthorized: false
    }
  });

} else {
  // 2. Fallback to Localhost (Your Laptop)
  console.log('🔗 Connecting to Local Redis...');
  connection = new IORedis({
    host: process.env.REDIS_HOST || 'localhost',
    port: Number(process.env.REDIS_PORT) || 6379,
    maxRetriesPerRequest: null,
    retryStrategy: (times) => Math.min(times * 50, 2000),
  });
}

// 3. The Silencer & Logger
connection.on('error', (err: any) => {
  if (err.code === 'ECONNREFUSED') {
    console.log('⚠️ Redis offline (Check docker or local server)');
  } else {
    console.error('Redis Connection Error:', err);
  }
});

connection.on('connect', () => {
  console.log('✅ Redis Connected Successfully!');
});

export default connection;