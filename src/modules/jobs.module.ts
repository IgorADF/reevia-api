import { Module } from '@nestjs/common';
import { JobService } from '@/jobs/jobs.service';
import { ScheduleModule as JobsSchedulerModule } from '@nestjs/schedule';
import { MessagesModule } from './messages.module';
import { UserModule } from './user.module';

@Module({
  imports: [JobsSchedulerModule.forRoot(), MessagesModule, UserModule],
  providers: [JobService],
})
export class JobsModule {}
