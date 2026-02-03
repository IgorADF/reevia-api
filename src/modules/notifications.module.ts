import { Module } from '@nestjs/common';
import { NotificationsController } from '@/http/controllers/notifications.controller';
import { NOTIFICATIONS_REPOSITORY_TOKEN } from '@/repositories/interfaces/notifications.interface';
import { SequelizeNotificationsRepository } from '@/repositories/sequelize/notifications.repository';
import { GetNotificationsFromUserUseCase } from '@/use-cases/get-notifications-from-user';
import { CreateNotificationUseCase } from '@/use-cases/create-notification';
import { AuthModule } from './auth.module';

@Module({
  imports: [AuthModule],
  providers: [
    GetNotificationsFromUserUseCase,
    CreateNotificationUseCase,
    {
      provide: NOTIFICATIONS_REPOSITORY_TOKEN,
      useClass: SequelizeNotificationsRepository,
    },
  ],
  controllers: [NotificationsController],
  exports: [CreateNotificationUseCase],
})
export class NotificationsModule {}
