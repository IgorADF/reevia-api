import { Global, Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { User } from '@/database/models/user.model';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Env } from '@/env/env';
import { ConnectedPhones } from '@/database/models/connected-phones.model';
import { LastMessages } from '@/database/models/last-messages.model';
import { Logs } from '@/database/models/logs.model';
import { AgendaRules } from '@/database/models/agenda-rules';
import { AgendaOverwriteDays } from '@/database/models/agenda-overwrite-days';
import { AgendaSchedules } from '@/database/models/agenda-schedules';
import { Notifications } from '@/database/models/notifications.model';
import { Agenda } from '@/database/models/agendas';
import { AccountIntentions } from '@/database/models/account-intentions.model';
import { CompanyInfos } from '@/database/models/company-infos';

const models = [
  User,
  ConnectedPhones,
  LastMessages,
  Logs,
  Agenda,
  AgendaRules,
  AgendaOverwriteDays,
  AgendaSchedules,
  Notifications,
  AccountIntentions,
  CompanyInfos,
];

@Global()
@Module({
  imports: [
    SequelizeModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService<Env, true>) => {
        const database_url = configService.get('DATABASE_URL', {
          infer: true,
        });

        const database_dialect = configService.get('DATABASE_DIALECT', {
          infer: true,
        });

        //Alterações aqui também devem refletir no config.js
        return {
          dialect: database_dialect,
          uri: database_url,
          models,
          logging: (msg) => {
            console.log('SQL Query:', msg);
          },
          timezone: '+00:00', // <-- ESSENCIAL: força UTC
          dialectOptions: {
            useUTC: true, // <-- garante que datas sejam tratadas como UTC
            dateStrings: true, // <-- trata datas como string ISO
          },
        };
      },
    }),
    SequelizeModule.forFeature(models),
  ],
  exports: [SequelizeModule, SequelizeModule.forFeature(models)],
})
export class DatabaseModule {}
