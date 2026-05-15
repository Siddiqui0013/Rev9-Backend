import { google } from 'googleapis';

export class GmailService {
  constructor() {
    this.oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );
    
    if (process.env.GOOGLE_REFRESH_TOKEN) {
      this.oauth2Client.setCredentials({ refresh_token: process.env.GOOGLE_REFRESH_TOKEN });
    }
    
    this.gmail = google.gmail({ version: 'v1', auth: this.oauth2Client });
  }

  async getUnreadEmails() {
    try {
      if (!process.env.GOOGLE_REFRESH_TOKEN) {
        console.warn("GOOGLE_REFRESH_TOKEN not set. Cannot fetch emails.");
        return [];
      }

      const response = await this.gmail.users.messages.list({
        userId: 'me',
        q: 'is:unread in:inbox',
        maxResults: 5
      });
      
      const messages = response.data.messages || [];
      const emails = [];
      
      for (const msg of messages) {
        const emailData = await this.gmail.users.messages.get({
          userId: 'me',
          id: msg.id,
        });
        
        const payload = emailData.data.payload;
        const headers = payload.headers;
        
        let subject = 'No Subject';
        let from = 'unknown';

        headers.forEach(header => {
          if (header.name === 'Subject') subject = header.value;
          if (header.name === 'From') from = header.value;
        });

        emails.push({
          id: msg.id,
          snippet: emailData.data.snippet,
          subject,
          from
        });

      }
      console.log("=======>", emails);
      return emails;
    } catch (error) {
      console.error('Error fetching emails from Gmail API:', error);
      return [];
    }
  }

async markEmailAsRead(messageId) {
  try {
    await this.gmail.users.messages.modify({
      userId: 'me',
      id: messageId,
      requestBody: {
        removeLabelIds: ['UNREAD']
      }
    });

    console.log(`Email ${messageId} marked as read.`);
  } catch (error) {
    console.error('Error marking email as read:', error);
  }
}
}

export const gmailService = new GmailService();