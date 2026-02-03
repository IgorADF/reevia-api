import { Module } from '@nestjs/common';
import { AppController } from '../http/controllers/_app.controller';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { envSchema } from '@/env/env';
import { AuthModule } from './auth.module';
import { EmailModule } from './email.module';
import { WebSocketModule } from './websocket.module';
import { DatabaseModule } from './database.module';
import { MessagesModule } from './messages.module';
import { JobsModule } from './jobs.module';
import { ApiWhatsappModule } from './api-whatsapp.module';
import { ConnectedPhonesModule } from './connected-phones.module';
import { AgendaModule } from './agenda.module';
import { NotificationsModule } from './notifications.module';
import { UserModule } from './user.module';
import { LogsModule } from './logs.module';
import { CompanyInfosModule } from './company-infos.module';

@Module({
  imports: [
    /* Global Modules */
    ConfigModule.forRoot({
      isGlobal: true,
      validate: (values) => {
        return envSchema.parse(values);
      },
    }),
    DatabaseModule,
    JwtModule.register({ global: true }),
    EmailModule,
    WebSocketModule,
    ApiWhatsappModule,
    JobsModule,

    /* Case Modules */
    UserModule,
    AuthModule,
    MessagesModule,
    ConnectedPhonesModule,
    AgendaModule,
    NotificationsModule,
    LogsModule,
    CompanyInfosModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
