import {
  LastMessagesAttributes,
  LastMessagesCreationAttributes,
} from '@/database/models/last-messages.model';
import { createToken } from '@/utils/nest';
import { Transaction } from 'sequelize';

export const LAST_MESSAGES_REPOSITORY_TOKEN = createToken('LastMessages');

export interface LastMessagesRepositoryInterface {
  create: (
    data: LastMessagesCreationAttributes[],
    transaction: Transaction | undefined | null,
  ) => Promise<void>;
  getLastMessages: (
    data: {
      send_phone_number: string;
      receiving_phone_number: string;
    },
    transaction: Transaction | undefined | null,
  ) => Promise<LastMessagesAttributes[]>;
  removePastData: () => Promise<void>;
}
