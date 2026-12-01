import nodemailer from 'nodemailer';
import type { EmailService, EmailMessage } from './email.interface.js';
import { env } from '../../config/environment.js';
import logger from '../logger/winston.js';

export const normalizeGmailAppPassword = (password: string): string => password.replace(/\s/g, '');

export class NodemailerEmailService implements EmailService {
  private transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: {
      user: env.EMAIL_USER,
      pass: normalizeGmailAppPassword(env.EMAIL_APP_PASSWORD),
    },
  });

  async verifyConnection(): Promise<boolean> {
    try {
      await this.transporter.verify();
      logger.info('Gmail SMTP connection verified successfully');
      return true;
    } catch (error) {
      logger.error('Gmail SMTP connection verification failed', {
        error: error instanceof Error ? error.message : 'Unknown error',
      });

      return false;
    }
  }

  async sendEmail(message: EmailMessage): Promise<void> {
    try {
      const info = await this.transporter.sendMail({
        from: env.EMAIL_FROM,
        to: message.to,
        subject: message.subject,
        html: message.html,
        text: message.text,
      });

      if (info.accepted.length === 0 || info.rejected.length > 0) {
        throw new Error('SMTP server did not accept the email recipient');
      }

      logger.info('Email accepted by SMTP server', {
        messageId: info.messageId,
        subject: message.subject,
        acceptedRecipients: info.accepted.length,
        rejectedRecipients: info.rejected.length,
      });
    } catch (error) {
      logger.error('Failed to send email', {
        recipient: message.to,
        error: error instanceof Error ? error.message : 'Unknown email error',
      });

      throw error;
    }
  }
}
