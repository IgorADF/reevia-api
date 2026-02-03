import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { InMemoryDB } from './db/InMemoryDB';
import { LogsRepositoryInterface } from '../interfaces/logs.interface';
import {
  LogsAttributes,
  LogsCreationAttributes,
} from '@/database/models/logs.model';

@Injectable()
export class InMemoryLogsRepository
  extends InMemoryDB
  implements LogsRepositoryInterface
{
  async create(data: LogsCreationAttributes) {
    const newEntity: LogsAttributes = {
      ...data,
      id: randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this._getDb().logs.push(newEntity);
  }
}
