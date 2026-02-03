import { z } from 'zod';
import {
  UserRepositoryInterface,
  USERS_REPOSITORY_TOKEN,
} from '../repositories/interfaces/users.interface';
import { hashPassword } from '@/utils/bcrypt';
import { Inject, Injectable } from '@nestjs/common';
import { createZodDto } from 'nestjs-zod';
import {
  ACCOUNT_INTENTIONS_REPOSITORY_TOKEN,
  AccountIntetionsRepositoryInterface,
} from '@/repositories/interfaces/account-intentions.interface';
import { EntityNotFound } from './errors/EntityNotFound';
import { InvalidToken } from './errors/InvalidToken';
import { ExpiredToken } from './errors/ExpiredToken';
import { EntityAlreadyExists } from './errors/EntityAlreadyExists';

const EmailConfirmationSchema = z.object({
  token: z.string().min(1),
  code: z
    .string()
    .max(6)
    .min(6)
    .transform((value) => Number(value))
    .refine((value) => !isNaN(value)),
});

class EmailConfirmationSchemaDto extends createZodDto(
  EmailConfirmationSchema,
) {}

export const CreateUserSchema = z.object({
  user_data: z.object({
    name: z.string().min(1).max(255),
    email: z.string().email().min(1).max(255),
    password: z.string().min(6).max(255),
  }),
  email_confirmation_data: EmailConfirmationSchema,
});

export class CreateUserDto extends createZodDto(CreateUserSchema) {}

@Injectable()
export class CreateUserUseCase {
  constructor(
    @Inject(USERS_REPOSITORY_TOKEN)
    private userRepository: UserRepositoryInterface,
    @Inject(ACCOUNT_INTENTIONS_REPOSITORY_TOKEN)
    private accountIntetionsRepository: AccountIntetionsRepositoryInterface,
  ) {}

  async execute({ email_confirmation_data, user_data }: CreateUserDto) {
    await this.validateIntention(email_confirmation_data);
    await this.validateEmail(user_data.email);

    const { email, name, password } = user_data;
    const new_user_formatted_data = {
      email,
      name,
      password: hashPassword(password),
      is_first_login: true,
    };

    const user = await this.userRepository.create(new_user_formatted_data);

    await this.accountIntetionsRepository.destroy({ email: user.email });
  }

  async validateIntention({ code, token }: EmailConfirmationSchemaDto) {
    const accountIntention = await this.accountIntetionsRepository.get({
      id: token,
    });

    if (!accountIntention) {
      throw new EntityNotFound();
    }

    try {
      if (accountIntention.tries <= 0) {
        throw new ExpiredToken();
      }

      const now = new Date().getTime();

      if (now > accountIntention.expire_dt.getTime()) {
        throw new ExpiredToken();
      }

      if (accountIntention.code !== code) {
        throw new InvalidToken();
      }
    } catch (error) {
      if (error instanceof InvalidToken) {
        await this.accountIntetionsRepository.update(
          {
            tries: accountIntention.tries - 1,
          },
          accountIntention.id,
        );
      }

      throw error;
    }
  }

  async validateEmail(email: string) {
    const user = await this.userRepository.get({ email });

    if (user) {
      throw new EntityAlreadyExists();
    }
  }
}
