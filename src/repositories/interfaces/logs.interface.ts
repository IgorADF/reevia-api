import { LogsCreationAttributes } from '@/database/models/logs.model';
import { createToken } from '@/utils/nest';

export const LOGS_REPOSITORY_TOKEN = createToken('Logs');

export interface LogsRepositoryInterface {
  create: (data: LogsCreationAttributes) => Promise<void>;
}
