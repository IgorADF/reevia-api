import {
  AgendaSchedulesAttributes,
  AgendaSchedulesCreationAttributes,
  AgendaSchedulesPartialAttributes,
} from '@/database/models/agenda-schedules';
import { createToken } from '@/utils/nest';

export const AGENDA_SCHEDULES_REPOSITORY_TOKEN = createToken('AgendaSchedules');

export interface AgendaSchedulesRepositoryInterface {
  create: (
    data: AgendaSchedulesCreationAttributes,
  ) => Promise<AgendaSchedulesAttributes>;

  get: (
    where: AgendaSchedulesPartialAttributes,
  ) => Promise<AgendaSchedulesAttributes | null>;
  getAll: (
    where: AgendaSchedulesPartialAttributes,
  ) => Promise<AgendaSchedulesAttributes[]>;
  getAllFromStartAndEndTime: (
    agenda_id: string,
    start_time: Date,
    end_time: Date,
    contact_phone_number?: string,
  ) => Promise<AgendaSchedulesAttributes[]>;
  getNextFromContactNumber: (
    contact_phone_number: string,
    start_time: Date,
  ) => Promise<AgendaSchedulesAttributes[]>;
  getBetweenStartTimeFromContactNumber(
    agenda_id: string,
    contact_phone_number: string,
    min_start_time: Date,
    max_start_time: Date,
  ): Promise<AgendaSchedulesAttributes[]>;

  remove: (id: string) => Promise<void>;
}
