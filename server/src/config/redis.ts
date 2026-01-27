import IORedis from 'ioredis';

// 1. Define the connection settings
const connection = new IORedis({
  host: process.env.REDIS_HOST || 'localhost',
  port: Number(process.env.REDIS_PORT) || 6379,
  maxRetriesPerRequest: null, // REQUIRED: Tells Redis "Don't crash if I wait too long"
  
  // 2. The Smart Reconnect (Exponential Backoff)
  retryStrategy: (times) => {
    return Math.min(times * 50, 2000); 
  }
});

// 3. The Silencer
// If Redis is offline, we catch the error here so it doesn't crash your app
connection.on('error', (err: any) => {
  if (err.code === 'ECONNREFUSED') {
    console.log('⚠️ Redis offline...');
  } else {
    console.error('Redis Error:', err);
  }
});

connection.on('connect', () => {
  console.log('✅ Redis Connected!');
});

export default connection;