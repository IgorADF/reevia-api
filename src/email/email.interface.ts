import { createToken } from '@/utils/nest';

export const EMAIL_TOKEN = createToken('EMAIL');

export interface SendMailInterface {
  to: string;
  subject: string;
  htmlBody: string;
}

export interface SendMailOptionsInterface {
  shouldThrowErrors: boolean;
}

export interface EmailInterface {
  sendMail: (
    data: SendMailInterface,
    options?: SendMailOptionsInterface,
  ) => Promise<void>;
}
