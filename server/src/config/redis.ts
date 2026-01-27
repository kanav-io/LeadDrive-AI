import IORedis from 'ioredis';

const redisUrl = process.env.REDIS_URL;

if (!redisUrl) {
  throw new Error('❌ REDIS_URL is missing from environment variables');
}

console.log('🔗 Connecting to Redis via TLS (rediss://)...');

const connection = new IORedis(redisUrl, {
  maxRetriesPerRequest: null,

  family: 0, 

  connectTimeout: 10000,

  tls: {
    rejectUnauthorized: false
  }
});

connection.on('connect', () => {
  console.log('✅ Redis Connected Successfully (TLS)!');
});

connection.on('error', (err: any) => {
  console.error('❌ Redis Error:', err.message);
});

export default connection;