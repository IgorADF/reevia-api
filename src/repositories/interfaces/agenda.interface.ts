import {
  AgendaAttributes,
  AgendaAttributesWithRules,
  AgendaAttributesWithUser,
  AgendaPartialAttributes,
} from '@/database/models/agendas';
import { UserPartialAttributes } from '@/database/models/user.model';
import { createToken } from '@/utils/nest';

export const AGENDA_REPOSITORY_TOKEN = createToken('Agenda');

export interface AgendaRepositoryInterface {
  getByUser: (
    user_id: string,
    include_rules: boolean,
  ) => Promise<AgendaAttributes | AgendaAttributesWithRules | null>;
  getWithUser: (
    where: AgendaPartialAttributes,
    whereUser?: UserPartialAttributes,
  ) => Promise<AgendaAttributesWithUser | null>;
}
