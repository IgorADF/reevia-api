import { z } from 'zod';
import {
  UserRepositoryInterface,
  USERS_REPOSITORY_TOKEN,
} from '../repositories/interfaces/users.interface';
import { Inject, Injectable } from '@nestjs/common';
import { createZodDto } from 'nestjs-zod';

export const UpdateUserSchema = z.object({
  name: z.string().nonempty().max(255),
});

export class UpdateUserDto extends createZodDto(UpdateUserSchema) {}

@Injectable()
export class UpdateUserUseCase {
  constructor(
    @Inject(USERS_REPOSITORY_TOKEN)
    private userRepository: UserRepositoryInterface,
  ) {}

  async execute(data: UpdateUserDto, user_id: string) {
    const { name } = data;

    const updated_user_data = await this.userRepository.updateUserById(
      { name },
      user_id,
    );

    return updated_user_data;
  }
}
