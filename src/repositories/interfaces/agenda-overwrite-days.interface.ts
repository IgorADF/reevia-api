import {
  AgendaOverwriteDaysAttributes,
  AgendaOverwriteDaysCreationAttributes,
  AgendaOverwriteDaysPartialAttributes,
} from '@/database/models/agenda-overwrite-days';
import { createToken } from '@/utils/nest';
import { Order } from 'sequelize';

export const AGENDA_OVERWRITE_DAYS_REPOSITORY_TOKEN = createToken(
  'AgendaOverwriteDays',
);

export interface AgendaOverwriteDaysRepositoryInterface {
  create: (data: AgendaOverwriteDaysCreationAttributes[]) => Promise<void>;

  getAll: (
    where: AgendaOverwriteDaysPartialAttributes,
    order?: Order,
  ) => Promise<AgendaOverwriteDaysAttributes[]>;
  getFromPeriod: (
    agenda_rule_id: string,
    start_utc_time: Date,
    end_utc_time: Date,
  ) => Promise<AgendaOverwriteDaysAttributes[]>;

  getOne: (
    where: AgendaOverwriteDaysPartialAttributes,
  ) => Promise<AgendaOverwriteDaysAttributes | null>;
  getOneFromDays: (
    array: Array<{ day: Date; agenda_rule_id: string }>,
  ) => Promise<AgendaOverwriteDaysAttributes | null>;

  remove: (id: string) => Promise<void>;
}
