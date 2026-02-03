import { Env } from '@/env/env';
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer, { Transporter } from 'nodemailer';
import {
  EmailInterface,
  SendMailInterface,
  SendMailOptionsInterface,
} from './email.interface';

@Injectable()
export class EmailService implements OnModuleInit, EmailInterface {
  private logger = new Logger(EmailService.name);

  private transporter: Transporter;

  constructor(private configService: ConfigService<Env, true>) {}

  async onModuleInit() {
    const email_host = this.configService.get('EMAIL_HOST', {
      infer: true,
    });

    const email_port = this.configService.get('EMAIL_PORT', {
      infer: true,
    });

    const email_user = this.configService.get('EMAIL_USER', {
      infer: true,
    });

    const email_pass = this.configService.get('EMAIL_PASSWORD', {
      infer: true,
    });

    const transporter = nodemailer.createTransport({
      host: email_host,
      port: email_port,
      auth: {
        user: email_user,
        pass: email_pass,
      },
    });

    this.transporter = transporter;
  }

  async sendMail(
    { htmlBody, subject, to }: SendMailInterface,
    options?: SendMailOptionsInterface,
  ) {
    const send_emails = this.configService.get('SEND_EMAILS', {
      infer: true,
    });

    if (send_emails === false) return;

    const email_user = this.configService.get('EMAIL_USER', {
      infer: true,
    });

    try {
      await this.transporter.sendMail({
        from: email_user,
        to,
        subject,
        html: htmlBody,
      });
    } catch (error) {
      this.logger.error(error);

      if (options && options.shouldThrowErrors) {
        throw error;
      }
    }
  }
}
