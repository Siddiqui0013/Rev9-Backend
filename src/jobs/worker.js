import { Worker } from 'bullmq';
import { redisConnection } from '../config/redis.js';
import { Ticket } from '../models/Ticket.js';

export const startWorker = () => {
  const worker = new Worker('email-queue', async job => {
    const emailData = job.data;
    console.log(`Worker processing email job: ${job.id} for email ${emailData.id}`);

    try {
      const ticket = new Ticket({
        ticketId: emailData.id,
        sender: emailData.from,
        subject: emailData.subject,
        body: emailData.snippet,
      });

      await ticket.save();
      console.log(`[Success] Ticket created successfully for email: ${emailData.id}`);
    } catch (error) {
      if (error.code === 11000) {
        console.warn(`[Skipped] Ticket already exists for email ${emailData.id}`);
      } else {
        console.error(`[Error] Failed to process ticket for email ${emailData.id}:`, error);
        throw error;
      }
    }
  }, { connection: redisConnection });

  worker.on('completed', job => {
    console.log(`Job ${job.id} has completed!`);
  });

  worker.on('failed', (job, err) => {
    console.log(`Job ${job.id} has failed with ${err.message}`);
  });

  console.log('Worker is listening to "email-queue"');
  return worker;
};
