import { Injectable } from '@nestjs/common';
import { InMemoryDB } from './db/InMemoryDB';
import { AgendaOverwriteDaysRepositoryInterface } from '../interfaces/agenda-overwrite-days.interface';
import {
  AgendaOverwriteDaysAttributes,
  AgendaOverwriteDaysCreationAttributes,
  AgendaOverwriteDaysPartialAttributes,
} from '@/database/models/agenda-overwrite-days';
import { Order } from 'sequelize';
import { randomUUID } from 'node:crypto';
import { filterArrayWithWhereObj } from '@/utils/sequelize';
import { DateTime } from 'luxon';
import { DefaultDateOnlyFormat } from '@/utils/date';

@Injectable()
export class InMemoryAgendaOverwriteDaysRepository
  extends InMemoryDB
  implements AgendaOverwriteDaysRepositoryInterface
{
  async create(data: AgendaOverwriteDaysCreationAttributes[]) {
    for (let index = 0; index < data.length; index++) {
      const newElement: AgendaOverwriteDaysAttributes = {
        ...data[index],
        id: randomUUID(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      this._getDb().agendaOverwriteDays.push(newElement);
    }
  }

  async getAll(where: AgendaOverwriteDaysPartialAttributes, order?: Order) {
    return filterArrayWithWhereObj<AgendaOverwriteDaysAttributes>(
      this._getDb().agendaOverwriteDays,
      where,
    );
  }

  getFromPeriod: (
    agenda_rule_id: string,
    start_utc_time: Date,
    end_utc_time: Date,
  ) => Promise<AgendaOverwriteDaysAttributes[]>;

  async getOne(where: AgendaOverwriteDaysPartialAttributes) {
    const elem = filterArrayWithWhereObj<AgendaOverwriteDaysAttributes>(
      this._getDb().agendaOverwriteDays,
      where,
    );

    return elem[0] ? elem[0] : null;
  }

  async getOneFromDays(array: Array<{ day: Date; agenda_rule_id: string }>) {
    for (
      let index = 0;
      index < this._getDb().agendaOverwriteDays.length;
      index++
    ) {
      const overwrite = this._getDb().agendaOverwriteDays[index];

      const foundFilter = array.find(
        (e) =>
          e.agenda_rule_id === overwrite.agenda_rule_id &&
          e.day.getTime() ===
            DateTime.fromFormat(overwrite.day, DefaultDateOnlyFormat)
              .toJSDate()
              .getTime(),
      );

      if (foundFilter) {
        return overwrite;
      }
    }

    return null;
  }

  async remove(id: string) {
    this._getDb().agendaOverwriteDays =
      this._getDb().agendaOverwriteDays.filter((e) => e.id !== id);
  }
}
