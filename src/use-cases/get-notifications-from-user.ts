import { Inject, Injectable } from '@nestjs/common';
import {
  NOTIFICATIONS_REPOSITORY_TOKEN,
  NotificationsRepositoryInterface,
} from '@/repositories/interfaces/notifications.interface';

@Injectable()
export class GetNotificationsFromUserUseCase {
  constructor(
    @Inject(NOTIFICATIONS_REPOSITORY_TOKEN)
    private notificationsRepository: NotificationsRepositoryInterface,
  ) {}

  async execute(user_id: string) {
    const notifications = await this.notificationsRepository.getAll({
      user_id,
    });

    return notifications;
  }
}
