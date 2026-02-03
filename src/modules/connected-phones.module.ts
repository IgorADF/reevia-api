import { Module } from '@nestjs/common';
import { ConnectedPhonesController } from '@/http/controllers/connected-phones.controller';
import { WhatsappIntegratePhoneNumberUseCase } from '@/use-cases/whatsapp-integrate-phone-number';
import { SequelizeConnectedPhonesRepository } from '@/repositories/sequelize/connected-phones.repository';
import { CONNECTED_PHONES_REPOSITORY_TOKEN } from '@/repositories/interfaces/connected-phones.interface';
import { ApiWhatsappModule } from './api-whatsapp.module';
import { ListConnectedPhonesUseCase } from '@/use-cases/list-connected-phones';
import { WhatsappRemovePhoneNumberIntegrateUseCase } from '@/use-cases/whatsapp-remove-phone-number-integration';
import { AuthModule } from './auth.module';
import { LogsModule } from './logs.module';

@Module({
  imports: [ApiWhatsappModule, AuthModule, LogsModule],
  controllers: [ConnectedPhonesController],
  providers: [
    WhatsappIntegratePhoneNumberUseCase,
    WhatsappRemovePhoneNumberIntegrateUseCase,
    ListConnectedPhonesUseCase,
    {
      provide: CONNECTED_PHONES_REPOSITORY_TOKEN,
      useClass: SequelizeConnectedPhonesRepository,
    },
  ],
  exports: [
    {
      provide: CONNECTED_PHONES_REPOSITORY_TOKEN,
      useClass: SequelizeConnectedPhonesRepository,
    },
  ],
})
export class ConnectedPhonesModule {}
