import { Controller, Get, Req } from '@nestjs/common';
import { GetNotificationsFromUserUseCase } from '@/use-cases/get-notifications-from-user';
import { RequestAuthUser } from '@/@types/RequestAuthUser';
import { UseAuthGuard } from '../guards/auth.guard';

@Controller('/notifications')
export class NotificationsController {
  constructor(
    private getNotificationsFromUserUseCase: GetNotificationsFromUserUseCase,
  ) {}

  @Get()
  @UseAuthGuard()
  async get(@Req() req: RequestAuthUser) {
    return await this.getNotificationsFromUserUseCase.execute(req.user_id);
  }
}
