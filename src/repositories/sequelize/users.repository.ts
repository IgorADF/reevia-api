import {
  User,
  UserCreationAttributes,
  UserPartialAttributes,
  UserUpdateAttributes,
} from '@/database/models/user.model';
import { UserRepositoryInterface } from '../interfaces/users.interface';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Transaction } from 'sequelize';

@Injectable()
export class SequelizeUserRepository implements UserRepositoryInterface {
  userModel: typeof User;

  constructor(
    @InjectModel(User)
    userModel: typeof User,
  ) {
    this.userModel = userModel;
  }

  async create(data: UserCreationAttributes) {
    const newUser = await this.userModel.create(data);
    return newUser.toJSON();
  }

  async getUserByEmailWithPassword(email: string) {
    const user = await this.userModel.scope('withPassword').findOne({
      where: { email },
    });
    if (!user) return null;
    return user.toJSON();
  }

  async getUserById(user_id: string) {
    const user = await this.userModel.findByPk(user_id);
    if (!user) return null;
    return user.toJSON();
  }

  async get(where: UserPartialAttributes) {
    const user = await this.userModel.findOne({ where });
    if (!user) return null;
    return user.toJSON();
  }

  async updateUserById(data: UserUpdateAttributes, user_id: string) {
    const [_, [updatedUser]] = await this.userModel.update(data, {
      where: {
        id: user_id,
      },
      returning: true, //only works for Postgres
    });

    return updatedUser ? updatedUser.toJSON() : undefined;
  }

  async updateUserPassword(
    {
      new_password,
      user_id,
    }: {
      user_id: string;
      new_password: string;
    },
    transaction?: Transaction,
  ) {
    await this.userModel.update(
      { password: new_password },
      {
        where: {
          id: user_id,
        },
        transaction,
      },
    );
  }
}
