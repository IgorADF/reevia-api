import { MessagesController } from '@/http/controllers/messages.controller';
import { WhatsappReceiveMessageUseCase } from '@/use-cases/whatsapp-receive-message';
import { Module } from '@nestjs/common';
import { SequelizeLastMessagesRepository } from '@/repositories/sequelize/last-messages.repository';
import { LAST_MESSAGES_REPOSITORY_TOKEN } from '@/repositories/interfaces/last-messages.interface';
import { FormatAgendaPublicUrl } from '@/use-cases/format-agenda-public-url';
import { AgendaModule } from './agenda.module';
import { ApiWhatsappModule } from './api-whatsapp.module';
import { WhatsappSendMessageUseCase } from '@/use-cases/whatsapp-send-message';
import { ConnectedPhonesModule } from './connected-phones.module';
import { LogsModule } from './logs.module';
import { CompanyInfosModule } from './company-infos.module';

@Module({
  imports: [
    AgendaModule,
    ApiWhatsappModule,
    ConnectedPhonesModule,
    LogsModule,
    CompanyInfosModule,
  ],
  providers: [
    FormatAgendaPublicUrl,
    WhatsappReceiveMessageUseCase,
    WhatsappSendMessageUseCase,
    {
      provide: LAST_MESSAGES_REPOSITORY_TOKEN,
      useClass: SequelizeLastMessagesRepository,
    },
  ],
  controllers: [MessagesController],
  exports: [
    {
      provide: LAST_MESSAGES_REPOSITORY_TOKEN,
      useClass: SequelizeLastMessagesRepository,
    },
  ],
})
export class MessagesModule {}
