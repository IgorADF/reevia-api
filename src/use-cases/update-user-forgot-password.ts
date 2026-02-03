import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService, TokenExpiredError } from '@nestjs/jwt';
import { Env } from '@/env/env';
import { ExpiredCredential } from './errors/ExpiredCredential';
import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';
import { validatePassword } from '@/utils/password';
import { InvalidPassword } from './errors/InvalidPassword';
import { hashPassword } from '@/utils/bcrypt';
import {
  UserRepositoryInterface,
  USERS_REPOSITORY_TOKEN,
} from '@/repositories/interfaces/users.interface';

export const UpdateUserForgotPasswordSchema = z.object({
  new_password: z
    .string()
    .min(6)
    .max(250)
    .nonempty()
    .refine((value) => {
      const isValid = validatePassword(value, false);
      return isValid;
    }),
});

export class UpdateUserForgotPasswordDto extends createZodDto(
  UpdateUserForgotPasswordSchema,
) {}

@Injectable()
export class UpdateUserForgotPassword {
  constructor(
    @Inject(USERS_REPOSITORY_TOKEN)
    private userRepository: UserRepositoryInterface,
    private configService: ConfigService<Env, true>,
    private jwtService: JwtService,
  ) {}

  async execute(
    recover_token: string,
    { new_password }: UpdateUserForgotPasswordDto,
  ) {
    try {
      validatePassword(new_password, true);
    } catch {
      throw new InvalidPassword();
    }

    let user_id: string = '';

    try {
      user_id = this.decodeRecoverToken(recover_token);
    } catch (error) {
      if (error instanceof TokenExpiredError) {
        throw new ExpiredCredential();
      }
      throw error;
    }

    const hashedPassword = hashPassword(new_password);

    await this.userRepository.updateUserPassword({
      user_id: user_id,
      new_password: hashedPassword,
    });
  }

  decodeRecoverToken(recover_token: string) {
    const recoverSecret = this.configService.get(
      'RECOVER_PASSWORD_TOKEN_SECRET',
      { infer: true },
    );

    const { user_id }: { user_id: string } = this.jwtService.verify(
      recover_token,
      {
        secret: recoverSecret,
      },
    );

    return user_id;
  }
}
