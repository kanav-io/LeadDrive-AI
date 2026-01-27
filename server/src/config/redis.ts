import IORedis from 'ioredis';

const redisUrl = process.env.REDIS_URL;

if (!redisUrl) {
  throw new Error('❌ REDIS_URL is missing from environment variables');
}

// Check if the URL implies a secure connection
const isTls = redisUrl.startsWith('rediss://');

console.log(`🔗 Redis Config: ${isTls ? 'Secure (TLS)' : 'Plain (TCP)'} | Forcing IPv4`);

const connection = new IORedis(redisUrl, {
  // 1. NETWORK FIX: Force IPv4. 
  // Render's IPv6 routing often times out with external providers like Upstash.
  family: 4, 

  // 2. BULLMQ REQUIREMENT:
  maxRetriesPerRequest: null,

  // 3. TIMEOUT SETTINGS: Increase to 20s to survive slow handshakes
  connectTimeout: 20000,
  keepAlive: 10000,

  // 4. TLS SETTINGS: Only apply if URL is rediss://
  // 'rejectUnauthorized: false' allows self-signed certs (common in cloud)
  tls: isTls ? { rejectUnauthorized: false } : undefined,
  
  // 5. Retry Strategy: Aggressive backoff
  retryStrategy: (times) => {
    return Math.min(times * 100, 3000);
  }
});

connection.on('connect', () => console.log('✅ Redis Connected Successfully!'));
connection.on('error', (err : any) => {
  // Only log critical errors, ignore interruptions
  if (err.code !== 'ECONNREFUSED' && err.code !== 'ETIMEDOUT') {
    console.error('❌ Redis Client Error:', err.message);
  }
});

export default connection;