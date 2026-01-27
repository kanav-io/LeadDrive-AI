import { Queue } from 'bullmq';
import connection from '../config/redis';

export const QUEUE_NAME = 'incoming-messages';

export const messageQueue = new Queue(QUEUE_NAME, {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: { 
      type: 'exponential', 
      delay: 10000 
    },
    removeOnComplete: {
      count: 100,
      age: 24 * 3600
    },
    removeOnFail: {
      count: 200
    }
  }
});

messageQueue.on('error', (err) => {
  if (err.message.includes('ECONNRESET') || err.message.includes('ETIMEDOUT')) {
    return;
  }
  console.error(`❌ BullMQ Queue Error [${QUEUE_NAME}]:`, err.message);
});