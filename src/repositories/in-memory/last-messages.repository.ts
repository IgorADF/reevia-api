import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { InMemoryDB } from './db/InMemoryDB';
import { LastMessagesRepositoryInterface } from '../interfaces/last-messages.interface';
import {
  LastMessagesAttributes,
  LastMessagesCreationAttributes,
} from '@/database/models/last-messages.model';

@Injectable()
export class InMemoryLastMessagesRepository
  extends InMemoryDB
  implements LastMessagesRepositoryInterface
{
  async create(datas: LastMessagesCreationAttributes[]) {
    for (let index = 0; index < datas.length; index++) {
      const data = datas[index];

      const newEntity: LastMessagesAttributes = {
        ...data,
        id: randomUUID(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      this._getDb().lastMessages.push(newEntity);
    }
  }

  async getLastMessages({
    receiving_phone_number,
    send_phone_number,
  }: {
    send_phone_number: string;
    receiving_phone_number: string;
  }) {
    return this._getDb().lastMessages.filter(
      (e) =>
        e.send_phone_number === send_phone_number &&
        e.receiving_phone_number === receiving_phone_number,
    );
  }

  removePastData: () => Promise<void>;
}
