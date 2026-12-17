import { Inject, Injectable, Logger } from '@nestjs/common';
import nodemailer, { type Transporter } from 'nodemailer';
import { APP_CONFIG, type AppConfig } from '../config.js';

export interface MailMessage {
  to: string;
  subject: string;
  text: string;
}

/**
 * Sends transactional emails. With MAIL_TRANSPORT=log (the default) messages are only
 * written to the log, so development needs no mail server. With MAIL_TRANSPORT=smtp they go
 * through SMTP_URL (for example Mailpit in docker compose, or your provider in production).
 *
 * Sending never throws: a failed email is logged and must not break an order or a review.
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger('Mail');
  private readonly transporter?: Transporter;
  /** Messages handed to the transport, kept for tests. */
  readonly sent: MailMessage[] = [];

  constructor(@Inject(APP_CONFIG) private readonly config: AppConfig) {
    if (config.mail.transport === 'smtp') {
      this.transporter = nodemailer.createTransport(config.mail.smtpUrl);
    }
  }

  async send(message: MailMessage): Promise<boolean> {
    if (process.env.NODE_ENV === 'test') this.sent.push(message);
    if (!this.transporter) {
      this.logger.log(`To ${message.to}: ${message.subject}`);
      return true;
    }
    try {
      await this.transporter.sendMail({ from: this.config.mail.from, ...message });
      return true;
    } catch (error) {
      this.logger.error(`Could not send "${message.subject}" to ${message.to}: ${String(error)}`);
      return false;
    }
  }
}
