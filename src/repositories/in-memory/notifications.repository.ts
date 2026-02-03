import { Injectable } from '@nestjs/common';
import { InMemoryDB } from './db/InMemoryDB';
import { NotificationsRepositoryInterface } from '../interfaces/notifications.interface';
import {
  NotificationsPartialAttributes,
  NotificationsCreationAttributes,
} from '@/database/models/notifications.model';
import { filterArrayWithWhereObj } from '@/utils/sequelize';
import { randomUUID } from 'node:crypto';

@Injectable()
export class InMemoryNotificationsRepository
  extends InMemoryDB
  implements NotificationsRepositoryInterface
{
  async getAll(where: NotificationsPartialAttributes) {
    return filterArrayWithWhereObj(this._getDb().notifications, where);
  }

  async create(data: NotificationsCreationAttributes) {
    this._getDb().notifications.push({
      ...data,
      id: randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }
}
