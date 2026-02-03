import { Module } from '@nestjs/common';
import { AGENDA_RULES_REPOSITORY_TOKEN } from '@/repositories/interfaces/agenda-rules.interface';
import { SequelizeAgendaRulesRepository } from '@/repositories/sequelize/agenda-rules.repository';
import { AgendaController } from '@/http/controllers/agenda.controller';
import { UpsertAgendaRulesUseCase } from '@/use-cases/upsert-agenda-rules';
import { GetAgendaRulesUseCase } from '@/use-cases/get-agenda-rules';
import { GetAvailableSchedulesUseCase } from '@/use-cases/get-available-schedules';
import { CreateAgendaOverwriteDayUseCase } from '@/use-cases/create-agenda-overwrite-day';
import { AGENDA_OVERWRITE_DAYS_REPOSITORY_TOKEN } from '@/repositories/interfaces/agenda-overwrite-days.interface';
import { SequelizeAgendaOverwriteDaysRepository } from '@/repositories/sequelize/agenda-overwrite-days.repository';
import { CreatePublicAgendaScheduleUseCase } from '@/use-cases/create-public-agenda-schedule';
import { AGENDA_SCHEDULES_REPOSITORY_TOKEN } from '@/repositories/interfaces/agenda-schedules.interface';
import { SequelizeAgendaSchedulesRepository } from '@/repositories/sequelize/agenda-schedules.repository';
import { GetAllSchedulesUseCase } from '@/use-cases/get-all-schedules';
import { AGENDA_REPOSITORY_TOKEN } from '@/repositories/interfaces/agenda.interface';
import { SequelizeAgendaRepository } from '@/repositories/sequelize/agenda.repository';
import { NotificationsModule } from './notifications.module';
import { GetAgendaOverwritesUseCase } from '@/use-cases/get-agenda-overwrites';
import { CreateAgendaScheduleUseCase } from '@/use-cases/create-agenda-schedule';
import { RemoveAgendaScheduleUseCase } from '@/use-cases/remove-agenda-schedule';
import { RemoveAgendaOverwriteDayUseCase } from '@/use-cases/remove-agenda-overwrite-day';
import { RemoveAgendaScheduleToPhoneNumberUseCase } from '@/use-cases/remove-agenda-schedule-to-phone-number';
import { ConnectedPhonesModule } from './connected-phones.module';
import { AuthModule } from './auth.module';
import { GetSchedulesByPhoneNumberUseCase } from '@/use-cases/get-schedules-by-phone-number';

@Module({
  imports: [NotificationsModule, ConnectedPhonesModule, AuthModule],
  providers: [
    UpsertAgendaRulesUseCase,
    GetAgendaRulesUseCase,
    GetAvailableSchedulesUseCase,
    CreateAgendaOverwriteDayUseCase,
    CreatePublicAgendaScheduleUseCase,
    GetAllSchedulesUseCase,
    GetAgendaOverwritesUseCase,
    CreateAgendaScheduleUseCase,
    RemoveAgendaScheduleUseCase,
    RemoveAgendaOverwriteDayUseCase,
    RemoveAgendaScheduleToPhoneNumberUseCase,
    GetSchedulesByPhoneNumberUseCase,
    {
      provide: AGENDA_REPOSITORY_TOKEN,
      useClass: SequelizeAgendaRepository,
    },
    {
      provide: AGENDA_RULES_REPOSITORY_TOKEN,
      useClass: SequelizeAgendaRulesRepository,
    },
    {
      provide: AGENDA_OVERWRITE_DAYS_REPOSITORY_TOKEN,
      useClass: SequelizeAgendaOverwriteDaysRepository,
    },
    {
      provide: AGENDA_SCHEDULES_REPOSITORY_TOKEN,
      useClass: SequelizeAgendaSchedulesRepository,
    },
  ],
  controllers: [AgendaController],
  exports: [
    {
      provide: AGENDA_REPOSITORY_TOKEN,
      useClass: SequelizeAgendaRepository,
    },
    {
      provide: AGENDA_RULES_REPOSITORY_TOKEN,
      useClass: SequelizeAgendaRulesRepository,
    },
    {
      provide: AGENDA_OVERWRITE_DAYS_REPOSITORY_TOKEN,
      useClass: SequelizeAgendaOverwriteDaysRepository,
    },
    {
      provide: AGENDA_SCHEDULES_REPOSITORY_TOKEN,
      useClass: SequelizeAgendaSchedulesRepository,
    },
  ],
})
export class AgendaModule {}
