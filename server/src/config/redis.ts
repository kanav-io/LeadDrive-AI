import IORedis from 'ioredis';

const redisUrl = process.env.REDIS_URL;

if (!redisUrl) {
  throw new Error('REDIS_URL is missing from environment variables');
}

const isTls = redisUrl.startsWith('rediss://');

const connection = new IORedis(redisUrl, {
  maxRetriesPerRequest: null,
  family: 4, 
  connectTimeout: 20000,
  keepAlive: 10000,
  tls: isTls ? { rejectUnauthorized: false } : undefined,
  retryStrategy: (times) => Math.min(times * 100, 3000),
});

connection.on('connect', () => {
  console.log('✅ Redis Connected');
});

connection.on('error', (err : any) => {
  if (err.code !== 'ECONNREFUSED' && err.code !== 'ETIMEDOUT') {
    console.error('Redis Error:', err.message);
  }
});

export default connection;