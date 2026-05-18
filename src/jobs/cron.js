import cron from 'node-cron';
import { gmailService } from '../services/gmailService.js';
import { pushEmailToQueue } from './queue.js';

export const startCronJob = () => {
  cron.schedule('*/30 * * * * *', async () => {
    console.log('Cron Job,,, Checking for new emails...');
    
    try {
      const newEmails = await gmailService.getUnreadEmails();
      
      if (newEmails.length > 0) {
        console.log(`Cron Job,,,, Found ${newEmails.length} unread emails.`);
        for (const email of newEmails) {
          await pushEmailToQueue(email);
          gmailService.markEmailAsRead(email.id);
        }
      } else {
        console.log('Cron Job,,,, No new unread emails.');
      }
    } catch (error) {
      console.error('Cron Job,,,, Error:', error);
    }
  });
  console.log('Cron job scheduled to run every 30 seconds.');
}