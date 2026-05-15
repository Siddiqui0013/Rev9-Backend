import { Queue } from 'bullmq';
import { redisConnection } from '../config/redis.js';

export const emailQueue = new Queue('email-queue', { connection: redisConnection });

export const pushEmailToQueue = async (emailData) => {
  await emailQueue.add('process-email', emailData, {
    jobId: emailData.id,
    removeOnComplete: true,
    removeOnFail: false,
  });
  console.log(`Added email ${emailData.id} to the processing queue`);
};
