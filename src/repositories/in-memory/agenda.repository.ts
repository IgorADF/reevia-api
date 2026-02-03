import { Injectable } from '@nestjs/common';
import { InMemoryDB } from './db/InMemoryDB';
import { AgendaRepositoryInterface } from '../interfaces/agenda.interface';
import {
  AgendaAttributes,
  AgendaAttributesWithUser,
  AgendaPartialAttributes,
} from '@/database/models/agendas';
import { filterArrayWithWhereObj } from '@/utils/sequelize';
import {
  UserAttributes,
  UserPartialAttributes,
} from '@/database/models/user.model';

@Injectable()
export class InMemoryAgendaRepository
  extends InMemoryDB
  implements AgendaRepositoryInterface
{
  async getByUser(user_id: string, include_rules: boolean) {
    return (
      this._getDb().agendas.find((agenda) => agenda.user_id === user_id) || null
    );
  }

  async getWithUser(
    where: AgendaPartialAttributes,
    whereUser?: UserPartialAttributes,
  ): Promise<AgendaAttributesWithUser | null> {
    const elem = filterArrayWithWhereObj<AgendaAttributes>(
      this._getDb().agendas,
      where,
    );

    const elemUsers = filterArrayWithWhereObj<UserAttributes>(
      this._getDb().users,
      whereUser,
    );

    let finalElem: AgendaAttributesWithUser | undefined = undefined;

    for (let index = 0; index < elem.length || !finalElem; index++) {
      const agenda = elem[index];

      const user = elemUsers.find((u) => u.id === agenda.user_id);
      if (!user) continue;

      finalElem = {
        ...agenda,
        user: user,
      };
    }

    return finalElem;
  }
}
