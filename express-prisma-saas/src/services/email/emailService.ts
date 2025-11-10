import nodemailer from 'nodemailer';
import logger from '../../utils/logger';
import { prisma } from '../../utils/prisma';

export class EmailService {
  private transporter: any;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  async sendInvitation(email: string, companyName: string, inviteLink: string) {
    try {
      const mailOptions = {
        from: process.env.SMTP_FROM,
        to: email,
        subject: `You're invited to join ${companyName}`,
        html: `
          <h1>You're invited to join ${companyName}</h1>
          <p>Click the link below to accept the invitation:</p>
          <a href="${inviteLink}">Accept Invitation</a>
          <p>This link expires in 7 days.</p>
        `,
      };

      await this.transporter.sendMail(mailOptions);
      
      await prisma.emailLog.create({
        data: {
          to: email,
          subject: mailOptions.subject,
          status: 'sent',
          sentAt: new Date(),
        },
      });

      logger.info('Invitation email sent', { email });
    } catch (error) {
      logger.error('Failed to send email', { error, email });
      
      await prisma.emailLog.create({
        data: {
          to: email,
          subject: `Invitation to ${companyName}`,
          status: 'failed',
          error: (error as any).message,
        },
      });
    }
  }

  async sendPasswordReset(email: string, resetLink: string) {
    try {
      await this.transporter.sendMail({
        from: process.env.SMTP_FROM,
        to: email,
        subject: 'Reset your password',
        html: `
          <h1>Password Reset</h1>
          <p>Click the link below to reset your password:</p>
          <a href="${resetLink}">Reset Password</a>
          <p>This link expires in 1 hour.</p>
        `,
      });

      logger.info('Reset email sent', { email });
    } catch (error) {
      logger.error('Failed to send reset email', { error, email });
    }
  }

  async sendWelcome(email: string, name: string) {
    try {
      await this.transporter.sendMail({
        from: process.env.SMTP_FROM,
        to: email,
        subject: 'Welcome to SaaS Platform',
        html: `
          <h1>Welcome, ${name}!</h1>
          <p>Your account has been created successfully.</p>
          <p>You can now login to your dashboard.</p>
        `,
      });

      logger.info('Welcome email sent', { email });
    } catch (error) {
      logger.error('Failed to send welcome email', { error, email });
    }
  }
}

export const emailService = new EmailService();
