import {
  AgendaRulesAttributes,
  AgendaRulesAttributesWithAgenda,
  // AgendaRulesAttributesWithIncludes,
  AgendaRulesCreationAttributes,
  AgendaRulesPartialAttributes,
} from '@/database/models/agenda-rules';
import { createToken } from '@/utils/nest';

export const AGENDA_RULES_REPOSITORY_TOKEN = createToken('AgendaRules');

export interface AgendaRulesRepositoryInterface {
  upsert: (data: AgendaRulesCreationAttributes) => Promise<void>;
  getOne: (
    where: AgendaRulesPartialAttributes,
  ) => Promise<AgendaRulesAttributes | null>;
  getOneWithAgenda: (
    where: AgendaRulesPartialAttributes,
    attributes: string[],
  ) => Promise<AgendaRulesAttributesWithAgenda | null>;
}
