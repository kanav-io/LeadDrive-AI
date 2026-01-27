import IORedis from 'ioredis';

let connection: IORedis;

if (process.env.REDIS_URL) {
  const isTls = process.env.REDIS_URL.startsWith('rediss://');

  connection = new IORedis(process.env.REDIS_URL, {
    maxRetriesPerRequest: null,

    family: 0,

    retryStrategy: (times) => Math.min(times * 50, 2000),

    tls: isTls ? { rejectUnauthorized: false } : undefined
  });

} else {
  connection = new IORedis({
    host: process.env.REDIS_HOST || 'localhost',
    port: Number(process.env.REDIS_PORT) || 6379,
    maxRetriesPerRequest: null,
    retryStrategy: (times) => Math.min(times * 50, 2000),
  });
}

connection.on('error', (err: any) => {

  if (err.code !== 'ECONNREFUSED' && err.code !== 'ETIMEDOUT') {
    console.error('Redis Connection Error:', err.message);
  }
});

connection.on('connect', () => {
  console.log('✅ Redis Connected');
});

export default connection;