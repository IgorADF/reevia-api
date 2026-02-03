import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { AgendaRepositoryInterface } from '../interfaces/agenda.interface';
import {
  Agenda,
  AgendaAttributesWithUser,
  AgendaPartialAttributes,
} from '@/database/models/agendas';
import { User, UserPartialAttributes } from '@/database/models/user.model';
import { AgendaRules } from '@/database/models/agenda-rules';

@Injectable()
export class SequelizeAgendaRepository implements AgendaRepositoryInterface {
  constructor(
    @InjectModel(Agenda)
    private agenda: typeof Agenda,
  ) {}

  async getByUser(user_id: string, include_rules: boolean) {
    let include = undefined;
    if (include_rules) {
      include = {
        model: AgendaRules,
        required: true,
      };
    }

    const agenda = await this.agenda.findOne({
      where: {
        user_id,
      },
      include,
    });

    return agenda ? agenda.toJSON() : null;
  }

  async getWithUser(
    where: AgendaPartialAttributes,
    whereUser?: UserPartialAttributes,
  ) {
    const agenda = await this.agenda.findOne({
      where,
      include: {
        model: User,
        required: true,
        where: whereUser ? whereUser : undefined,
      },
    });

    if (!agenda) {
      return null;
    }

    const _agenda = agenda.toJSON();
    return _agenda as AgendaAttributesWithUser;
  }
}
