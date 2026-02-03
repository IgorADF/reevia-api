import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { AgendaOverwriteDaysRepositoryInterface } from '../interfaces/agenda-overwrite-days.interface';
import {
  AgendaOverwriteDays,
  AgendaOverwriteDaysCreationAttributes,
  AgendaOverwriteDaysPartialAttributes,
} from '@/database/models/agenda-overwrite-days';
import { Order } from 'sequelize';
import { Op } from 'sequelize';

@Injectable()
export class SequelizeAgendaOverwriteDaysRepository
  implements AgendaOverwriteDaysRepositoryInterface
{
  constructor(
    @InjectModel(AgendaOverwriteDays)
    private agendaOverwriteDays: typeof AgendaOverwriteDays,
  ) {}

  async create(data: AgendaOverwriteDaysCreationAttributes[]) {
    await this.agendaOverwriteDays.bulkCreate(data);
  }

  async getAll(where: AgendaOverwriteDaysPartialAttributes, order?: Order) {
    const overwrites = await this.agendaOverwriteDays.findAll({
      where,
      order: order ?? undefined,
    });
    return overwrites.map((e) => e.toJSON());
  }

  async getFromPeriod(
    agenda_rule_id: string,
    start_time: Date,
    end_time: Date,
  ) {
    const where = {
      day: {
        [Op.between]: [start_time, end_time],
      },
      agenda_rule_id,
    };

    const overwrites = await this.agendaOverwriteDays.findAll({
      where,
    });

    return overwrites.map((e) => e.toJSON());
  }

  async getOne(where: AgendaOverwriteDaysPartialAttributes) {
    const overwrite = await this.agendaOverwriteDays.findOne({ where });
    return overwrite ? overwrite.toJSON() : null;
  }

  async getOneFromDays(array: Array<{ day: Date; agenda_rule_id: string }>) {
    if (array.length === 0) return null;

    const where: { [key: symbol]: Array<object> } = {
      [Op.or]: [],
    };

    array.forEach((e) => {
      where[Op.or].push({
        day: e.day,
        agenda_rule_id: e.agenda_rule_id,
      });
    });

    const overwrite = await this.agendaOverwriteDays.findOne({ where });
    return overwrite ? overwrite.toJSON() : null;
  }

  async remove(id: string) {
    await this.agendaOverwriteDays.destroy({ where: { id } });
  }
}
