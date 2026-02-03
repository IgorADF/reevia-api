import { Module } from '@nestjs/common';
import { LOGS_REPOSITORY_TOKEN } from '@/repositories/interfaces/logs.interface';
import { SequelizeLogsRepository } from '@/repositories/sequelize/logs.repository';

@Module({
  providers: [
    {
      provide: LOGS_REPOSITORY_TOKEN,
      useClass: SequelizeLogsRepository,
    },
  ],
  exports: [
    {
      provide: LOGS_REPOSITORY_TOKEN,
      useClass: SequelizeLogsRepository,
    },
  ],
})
export class LogsModule {}
