import { Injectable } from '@nestjs/common';
import { InMemoryDB } from './db/InMemoryDB';
import { AgendaSchedulesRepositoryInterface } from '../interfaces/agenda-schedules.interface';
import {
  AgendaSchedulesCreationAttributes,
  AgendaSchedulesAttributes,
  AgendaSchedulesPartialAttributes,
} from '@/database/models/agenda-schedules';
import { filterArrayWithWhereObj } from '@/utils/sequelize';

@Injectable()
export class InMemoryAgendaSchedulesRepository
  extends InMemoryDB
  implements AgendaSchedulesRepositoryInterface
{
  create: (
    data: AgendaSchedulesCreationAttributes,
  ) => Promise<AgendaSchedulesAttributes>;

  get: (
    where: AgendaSchedulesPartialAttributes,
  ) => Promise<AgendaSchedulesAttributes | null>;

  async getAll(where: AgendaSchedulesPartialAttributes) {
    return filterArrayWithWhereObj(this._getDb().agendaSchedules, where);
  }

  async getAllFromStartAndEndTime(
    agenda_id: string,
    start_time: Date,
    end_time: Date,
    contact_phone_number?: string,
  ) {
    return this._getDb().agendaSchedules.filter((schedule) => {
      return (
        schedule.agenda_id === agenda_id &&
        schedule.start_time.getTime() >= start_time.getTime() &&
        schedule.end_time.getTime() <= end_time.getTime() &&
        (!contact_phone_number ||
          schedule.contact_phone_number === contact_phone_number)
      );
    });
  }

  getNextFromContactNumber: (
    contact_phone_number: string,
    start_time: Date,
  ) => Promise<AgendaSchedulesAttributes[]>;

  async getBetweenStartTimeFromContactNumber(
    agenda_id: string,
    contact_phone_number: string,
    min_start_time: Date,
    max_start_time: Date,
  ): Promise<AgendaSchedulesAttributes[]> {
    return filterArrayWithWhereObj(this._getDb().agendaSchedules);
  }

  remove: (id: string) => Promise<void>;
}
