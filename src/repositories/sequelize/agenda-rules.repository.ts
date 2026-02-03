import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import {
  AgendaRules,
  AgendaRulesAttributesWithAgenda,
  AgendaRulesCreationAttributes,
  AgendaRulesPartialAttributes,
} from '@/database/models/agenda-rules';
import { AgendaRulesRepositoryInterface } from '../interfaces/agenda-rules.interface';
import { Agenda } from '@/database/models/agendas';

@Injectable()
export class SequelizeAgendaRulesRepository
  implements AgendaRulesRepositoryInterface
{
  constructor(
    @InjectModel(AgendaRules)
    private agendaRules: typeof AgendaRules,
  ) {}

  async upsert(data: AgendaRulesCreationAttributes) {
    const where = { agenda_id: data.agenda_id };

    const agendaRule = await this.agendaRules.findOne({
      where,
      attributes: ['id'],
    });

    if (!agendaRule) {
      await this.agendaRules.create(data);
      return;
    }

    await this.agendaRules.update(data, { where });
  }

  async getOne(where: AgendaRulesPartialAttributes) {
    const agendaRule = await this.agendaRules.findOne({
      where,
    });

    if (!agendaRule) {
      return null;
    }

    return agendaRule.toJSON();
  }

  async getOneWithAgenda(
    where: AgendaRulesPartialAttributes,
    attributes: string[],
  ) {
    const agendaRule = await this.agendaRules.findOne({
      where,
      attributes,
      include: {
        model: Agenda,
        required: true,
      },
    });

    if (!agendaRule) {
      return null;
    }

    const _agendaRule = agendaRule.toJSON();
    return _agendaRule as AgendaRulesAttributesWithAgenda;
  }
}
