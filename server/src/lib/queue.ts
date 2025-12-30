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
      count: 500, // Keep last 500 successful jobs
      age: 24 * 3600 // or keep for 24 hours
    },

    removeOnFail: {
      count: 1000 // Keep the last 1000 failures for inspection
    }
  }
});


messageQueue.on('error', (err) => {
  console.error(`❌ BullMQ Queue Error [${QUEUE_NAME}]:`, err);
});