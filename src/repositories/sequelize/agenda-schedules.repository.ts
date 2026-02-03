import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { AgendaSchedulesRepositoryInterface } from '../interfaces/agenda-schedules.interface';
import {
  AgendaSchedules,
  AgendaSchedulesCreationAttributes,
  AgendaSchedulesPartialAttributes,
} from '@/database/models/agenda-schedules';
import { WhereOptions } from 'sequelize';
import { Op } from 'sequelize';

@Injectable()
export class SequelizeAgendaSchedulesRepository
  implements AgendaSchedulesRepositoryInterface
{
  constructor(
    @InjectModel(AgendaSchedules)
    private agendaSchedules: typeof AgendaSchedules,
  ) {}

  async create(data: AgendaSchedulesCreationAttributes) {
    const sup = await this.agendaSchedules.create(data);
    return sup.toJSON();
  }

  async get(where: AgendaSchedulesPartialAttributes) {
    const schedule = await this.agendaSchedules.findOne({ where });
    return schedule ? schedule.toJSON() : null;
  }

  async getAll(where: AgendaSchedulesPartialAttributes) {
    const schedules = await this.agendaSchedules.findAll({ where });
    return schedules.map((e) => e.toJSON());
  }

  async getAllFromStartAndEndTime(
    agenda_id: string,
    start_time: Date,
    end_time: Date,
    contact_phone_number?: string,
  ) {
    const where: WhereOptions = {
      agenda_id,
      start_time: {
        [Op.gte]: start_time,
      },
      end_time: {
        [Op.lte]: end_time,
      },
    };

    if (contact_phone_number) {
      where['contact_phone_number'] = contact_phone_number;
    }

    const schedules = await this.agendaSchedules.findAll({ where });
    return schedules.map((e) => e.toJSON());
  }

  async getNextFromContactNumber(
    contact_phone_number: string,
    start_time: Date,
  ) {
    const where = {
      contact_phone_number,
      start_time: {
        [Op.gt]: start_time,
      },
    };

    const schedules = await this.agendaSchedules.findAll({ where, raw: true });
    return schedules;
  }

  async getBetweenStartTimeFromContactNumber(
    agenda_id: string,
    contact_phone_number: string,
    min_start_time: Date,
    max_start_time: Date,
  ) {
    const where = {
      agenda_id,
      contact_phone_number,
      [Op.between]: [min_start_time, max_start_time],
    };

    const schedules = await this.agendaSchedules.findAll({ where, raw: true });
    return schedules;
  }

  async remove(id: string) {
    await this.agendaSchedules.destroy({ where: { id } });
  }
}
