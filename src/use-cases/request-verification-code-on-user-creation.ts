import { z } from 'zod';
import { Inject, Injectable } from '@nestjs/common';
import { createZodDto } from 'nestjs-zod';
import { ESystemLanguage } from '@/enums/ESystemLanguage';
import {
  ACCOUNT_INTENTIONS_REPOSITORY_TOKEN,
  AccountIntetionsRepositoryInterface,
} from '@/repositories/interfaces/account-intentions.interface';
import { AccountIntentionsCreationAttributes } from '@/database/models/account-intentions.model';
import { DateTime } from 'luxon';
import { EMAIL_TOKEN } from '@/email/email.interface';
import { EmailService } from '@/email/email.service';
import { SendMailError } from './errors/SendMailError';
import {
  UserRepositoryInterface,
  USERS_REPOSITORY_TOKEN,
} from '@/repositories/interfaces/users.interface';
import { EntityAlreadyExists } from './errors/EntityAlreadyExists';

export const RequestVerificationCodeOnUserCreationSchema = z.object({
  email: z.string().email().max(255),
  language: z.enum([ESystemLanguage.PT, ESystemLanguage.EN]),
});

export class RequestVerificationCodeOnUserCreationDto extends createZodDto(
  RequestVerificationCodeOnUserCreationSchema,
) {}

@Injectable()
export class RequestVerificationCodeOnUserCreationUseCase {
  constructor(
    @Inject(ACCOUNT_INTENTIONS_REPOSITORY_TOKEN)
    private accountIntetionsRepository: AccountIntetionsRepositoryInterface,
    @Inject(EMAIL_TOKEN)
    private emailService: EmailService,
    @Inject(USERS_REPOSITORY_TOKEN)
    private userRepository: UserRepositoryInterface,
  ) {}

  async execute({ email, language }: RequestVerificationCodeOnUserCreationDto) {
    await this.validateEmail(email);

    await this.accountIntetionsRepository.destroy({ email });

    const account_intentions_default_values = {
      code: Number(
        DateTime.now().setZone('UTC').toMillis().toString().slice(-6),
      ),
      expire_dt: DateTime.now().setZone('UTC').plus({ minutes: 15 }).toJSDate(),
      tries: 3,
    };

    const account_intentions_to_create: AccountIntentionsCreationAttributes = {
      ...account_intentions_default_values,
      email,
      language,
    };

    const { id, code } = await this.accountIntetionsRepository.create(
      account_intentions_to_create,
    );

    await this.sendEmail(email, language, code);

    return { token: id };
  }

  async sendEmail(email: string, language: string, code: number) {
    let htmlBody: string;
    let subject: string;

    switch (language) {
      case ESystemLanguage.EN: {
        htmlBody = `<p>Your code to register in system is: <b>${code}</b></p>`;
        subject = 'Register - Schedule Assistent';
        break;
      }

      default: {
        htmlBody = `<p>Seu código de cadastro na plataforma é: <b>${code}</b></p>`;
        subject = 'Cadastro - Assistente de Agendamento';
      }
    }

    try {
      await this.emailService.sendMail({
        htmlBody,
        subject,
        to: email,
      });
    } catch {
      throw new SendMailError();
    }
  }

  async validateEmail(email: string) {
    const user = await this.userRepository.get({ email });

    if (user) {
      throw new EntityAlreadyExists();
    }
  }
}
