import { Inject, Injectable } from '@nestjs/common';
import {
  UserRepositoryInterface,
  USERS_REPOSITORY_TOKEN,
} from '../repositories/interfaces/users.interface';
import { EntityNotFound } from './errors/EntityNotFound';

@Injectable()
export class GetCurrentUserDataUseCase {
  constructor(
    @Inject(USERS_REPOSITORY_TOKEN)
    private userRepository: UserRepositoryInterface,
  ) {}

  async execute(user_id: string) {
    const user = await this.userRepository.getUserById(user_id);

    if (!user) {
      throw new EntityNotFound();
    }

    return user;
  }
}
