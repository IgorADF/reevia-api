import { Injectable } from '@nestjs/common';
import { EmailInterface } from './email.interface';

@Injectable()
export class TestEmailService implements EmailInterface {
  async sendMail() {}
}
