import {
  UserAttributes,
  UserCreationAttributes,
  UserNoPassword,
  UserPartialAttributes,
  UserUpdateAttributes,
} from '@/database/models/user.model';
import { createToken } from '@/utils/nest';
import { Transaction } from 'sequelize';

export const USERS_REPOSITORY_TOKEN = createToken('Users');

export interface UserRepositoryInterface {
  create: (data: UserCreationAttributes) => Promise<UserNoPassword>;
  getUserByEmailWithPassword: (email: string) => Promise<UserAttributes | null>;
  getUserById: (user_id: string) => Promise<UserNoPassword | null>;
  get: (where: UserPartialAttributes) => Promise<UserNoPassword | null>;
  updateUserById(
    data: UserUpdateAttributes,
    user_id: string,
  ): Promise<UserAttributes | undefined>;
  updateUserPassword(
    {
      new_password,
      user_id,
    }: {
      user_id: string;
      new_password: string;
    },
    transaction?: Transaction,
  ): Promise<void>;
}
