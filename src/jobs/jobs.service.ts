import {
  ACCOUNT_INTENTIONS_REPOSITORY_TOKEN,
  AccountIntetionsRepositoryInterface,
} from '@/repositories/interfaces/account-intentions.interface';
import {
  LAST_MESSAGES_REPOSITORY_TOKEN,
  LastMessagesRepositoryInterface,
} from '@/repositories/interfaces/last-messages.interface';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class JobService {
  private readonly logger = new Logger(JobService.name);

  constructor(
    @Inject(LAST_MESSAGES_REPOSITORY_TOKEN)
    private lastMessagesRepository: LastMessagesRepositoryInterface,
    @Inject(ACCOUNT_INTENTIONS_REPOSITORY_TOKEN)
    private accountIntetionsRepository: AccountIntetionsRepositoryInterface,
  ) {}

  @Cron(CronExpression.EVERY_30_MINUTES, { name: 'remove_messages' })
  async handleRemoveMessages() {
    try {
      await this.lastMessagesRepository.removePastData();
      this.logger.log('Success running remove_messages cron');
    } catch (error) {
      this.logger.error(
        'Error calling remove_messages cron - Error ' + JSON.stringify(error),
      );
    }
  }

  @Cron(CronExpression.EVERY_HOUR, { name: 'remove_account_intentions' })
  async handleRemoveAccountIntentions() {
    try {
      await this.accountIntetionsRepository.removePastData();
      this.logger.log('Success running remove_account_intentions cron');
    } catch (error) {
      this.logger.error(
        'Error calling remove_account_intentions cron - Error ' +
          JSON.stringify(error),
      );
    }
  }
}
