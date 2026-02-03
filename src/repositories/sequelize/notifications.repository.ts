import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { NotificationsRepositoryInterface } from '../interfaces/notifications.interface';
import {
  Notifications,
  NotificationsCreationAttributes,
  NotificationsPartialAttributes,
} from '@/database/models/notifications.model';

@Injectable()
export class SequelizeNotificationsRepository
  implements NotificationsRepositoryInterface
{
  constructor(
    @InjectModel(Notifications)
    private notificationModel: typeof Notifications,
  ) {}

  async create(data: NotificationsCreationAttributes) {
    await this.notificationModel.create(data);
  }

  async getAll(where: NotificationsPartialAttributes) {
    const notifications = await this.notificationModel.findAll({
      where,
      order: [['createdAt', 'DESC']],
    });

    return notifications.map((e) => e.toJSON());
  }
}
