import {
  NotificationsAttributes,
  NotificationsCreationAttributes,
  NotificationsPartialAttributes,
} from '@/database/models/notifications.model';
import { createToken } from '@/utils/nest';

export const NOTIFICATIONS_REPOSITORY_TOKEN = createToken('Notifications');

export interface NotificationsRepositoryInterface {
  create: (data: NotificationsCreationAttributes) => Promise<void>;
  getAll: (
    where: NotificationsPartialAttributes,
  ) => Promise<NotificationsAttributes[]>;
}
