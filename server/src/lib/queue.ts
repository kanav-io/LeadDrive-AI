import { Queue } from 'bullmq';
import connection from '../config/redis'; // Importing the file we just made above

// We give the queue a name so the Worker knows where to look
export const QUEUE_NAME = 'incoming-messages';

export const messageQueue = new Queue(QUEUE_NAME, {
  connection, // Use the shared connection
  defaultJobOptions: {
    attempts: 5, // If the AI fails, try 5 times
    backoff: { 
      type: 'exponential', 
      delay: 10000 // Wait 10s, then 20s, then 40s between tries
    },
    removeOnComplete: true, // Auto-delete finished jobs to keep Redis clean
    removeOnFail: false     // Keep failed jobs so you can inspect them
  }
});