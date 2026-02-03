import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { UserAttributes } from '@/database/models/user.model';
import { ConnectedPhonesAttributes } from '@/database/models/connected-phones.model';
import { createToken } from '@/utils/nest';
import { LastMessagesAttributes } from '@/database/models/last-messages.model';
import { LogsAttributes } from '@/database/models/logs.model';
import { AgendaOverwriteDaysAttributes } from '@/database/models/agenda-overwrite-days';
import { AgendaAttributes } from '@/database/models/agendas';
import { AgendaRulesAttributes } from '@/database/models/agenda-rules';
import { AgendaSchedulesAttributes } from '@/database/models/agenda-schedules';
import { NotificationsAttributes } from '@/database/models/notifications.model';

export const DB_ID_TOKEN = createToken('IM_DB');

export interface InMemoryDBProps {
  users: UserAttributes[];
  connectedPhones: ConnectedPhonesAttributes[];
  lastMessages: LastMessagesAttributes[];
  logs: LogsAttributes[];
  agendaOverwriteDays: AgendaOverwriteDaysAttributes[];
  agendas: AgendaAttributes[];
  agendaRules: AgendaRulesAttributes[];
  agendaSchedules: AgendaSchedulesAttributes[];
  notifications: NotificationsAttributes[];
}

export function getDb(db_id: string): InMemoryDBProps {
  return dbs[db_id];
}

export function createDb(): string {
  const db_id = randomUUID();

  dbs[db_id] = {
    users: [],
    connectedPhones: [],
    lastMessages: [],
    logs: [],
    agendaOverwriteDays: [],
    agendas: [],
    agendaRules: [],
    agendaSchedules: [],
    notifications: [],
  };

  return db_id;
}

export function removeDb(db_id: string) {
  delete dbs?.[db_id];
}

const dbs: { [chave: string]: InMemoryDBProps } = {};

@Injectable()
export class InMemoryDB {
  constructor(@Inject(DB_ID_TOKEN) private db_id: string) {}

  _getDb() {
    return getDb(this.db_id);
  }
}
