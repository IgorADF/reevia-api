import { z } from 'zod';
import {
  UserRepositoryInterface,
  USERS_REPOSITORY_TOKEN,
} from '../repositories/interfaces/users.interface';
import { comparePassword } from '@/utils/bcrypt';
import { InvalidCredential } from './errors/InvalidCredential';
import { Inject, Injectable } from '@nestjs/common';
import { createZodDto } from 'nestjs-zod';

export const AuthUserSchema = z.object({
  email: z.string().email().max(255),
  password: z.string().max(255),
});

export class AuthUserDto extends createZodDto(AuthUserSchema) {}

@Injectable()
export class AuthUserUseCase {
  constructor(
    @Inject(USERS_REPOSITORY_TOKEN)
    private userRepository: UserRepositoryInterface,
  ) {}

  async execute({ email, password }: AuthUserDto) {
    /* Attention: Password Must Not Be Returned To Client */

    const user = await this.userRepository.getUserByEmailWithPassword(email);

    if (!user) {
      throw new InvalidCredential();
    }

    const isValidPassword = comparePassword(password, user.password);
    if (!isValidPassword) {
      throw new InvalidCredential();
    }

    await this.updateUserFirstLogin(user.id);

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      is_first_login: user.is_first_login,
    };
  }

  async updateUserFirstLogin(user_id: string) {
    await this.userRepository.updateUserById(
      { is_first_login: false },
      user_id,
    );
  }
}
