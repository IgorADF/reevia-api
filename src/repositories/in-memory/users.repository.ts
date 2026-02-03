import { UserRepositoryInterface } from '../interfaces/users.interface';
import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { InMemoryDB } from './db/InMemoryDB';
import {
  UserAttributes,
  UserCreationAttributes,
  UserNoPassword,
  UserPartialAttributes,
  UserUpdateAttributes,
} from '@/database/models/user.model';

@Injectable()
export class InMemoryUserRepository
  extends InMemoryDB
  implements UserRepositoryInterface
{
  async create(data: UserCreationAttributes) {
    const newUser: UserAttributes = {
      ...data,
      id: randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this._getDb().users.push(newUser);

    const returnUser = { ...newUser, password: undefined };

    return returnUser;
  }

  async getUserByEmailWithPassword(email: string) {
    return this._getDb().users.find((user) => user.email === email) || null;
  }

  async getUserById(user_id: string) {
    const user =
      this._getDb().users.find((user) => user.id === user_id) || null;

    if (!user) return null;

    const returnUser = { ...user, password: undefined };

    return returnUser;
  }

  get: (where: UserPartialAttributes) => Promise<UserNoPassword | null>;

  async updateUserById(data: UserUpdateAttributes, user_id: string) {
    const userIndex = this._getDb().users.findIndex(
      (user) => user.id === user_id,
    );

    if (userIndex == -1) {
      return;
    }

    const dataToUpdate: { [key: string]: unknown } = {};
    const keys = Object.keys(data) as (keyof UserUpdateAttributes)[];

    for (let index = 0; index < keys.length; index++) {
      const key = keys[index];
      dataToUpdate[key] = data[key];
    }

    this._getDb().users[userIndex] = {
      ...this._getDb().users[userIndex],

      ...dataToUpdate,
    };

    const user = this._getDb().users[userIndex];
    return user;
  }

  async updateUserPassword({
    new_password,
    user_id,
  }: {
    user_id: string;
    new_password: string;
  }) {
    const userIndex = this._getDb().users.findIndex(
      (user) => user.id === user_id,
    );

    if (userIndex == -1) {
      return;
    }

    const dataToUpdate = { password: new_password };

    this._getDb().users[userIndex] = {
      ...this._getDb().users[userIndex],

      ...dataToUpdate,
    };
  }
}
