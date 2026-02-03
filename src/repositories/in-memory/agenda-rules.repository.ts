import { Injectable } from '@nestjs/common';
import { InMemoryDB } from './db/InMemoryDB';
import { AgendaRulesRepositoryInterface } from '../interfaces/agenda-rules.interface';
import {
  AgendaRulesAttributes,
  AgendaRulesAttributesWithAgenda,
  AgendaRulesCreationAttributes,
  AgendaRulesPartialAttributes,
} from '@/database/models/agenda-rules';
import { filterArrayWithWhereObj } from '@/utils/sequelize';

@Injectable()
export class InMemoryAgendaRulesRepository
  extends InMemoryDB
  implements AgendaRulesRepositoryInterface
{
  async getOne(where: AgendaRulesPartialAttributes) {
    const elem = filterArrayWithWhereObj<AgendaRulesAttributes>(
      this._getDb().agendaRules,
      where,
    );

    return elem[0] ? elem[0] : null;
  }

  getOneWithAgenda: (
    where: AgendaRulesPartialAttributes,
    attributes: string[],
  ) => Promise<AgendaRulesAttributesWithAgenda | null>;

  upsert: (data: AgendaRulesCreationAttributes) => Promise<void>;
}
