import { Inject, Injectable } from '@nestjs/common';
import {
  NOTIFICATIONS_REPOSITORY_TOKEN,
  NotificationsRepositoryInterface,
} from '@/repositories/interfaces/notifications.interface';
import { NotificationsCreationAttributes } from '@/database/models/notifications.model';

@Injectable()
export class CreateNotificationUseCase {
  constructor(
    @Inject(NOTIFICATIONS_REPOSITORY_TOKEN)
    private notificationsRepository: NotificationsRepositoryInterface,
  ) {}

  async execute(data: NotificationsCreationAttributes) {
    try {
      await this.notificationsRepository.create(data);
      return { success: true };
    } catch {
      return { success: false };
    }
  }
}
