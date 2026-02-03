import { Inject, Injectable, Logger } from '@nestjs/common';
import {
  CONNECTED_PHONES_REPOSITORY_TOKEN,
  ConnectedPhonesRepositoryInterface,
} from '@/repositories/interfaces/connected-phones.interface';
import {
  API_WHATSAPP_TOKEN,
  ApiWhatsappInterface,
} from '@/api-whatsapp/api-whatsapp.interface';
import { ApiWhatsappCallError } from './errors/api-whatsapp/ApiWhatsappCallError';
import { getErrorResData } from '@/utils/axios';
import { ApiWhatsappResponseErrorInterface } from '@/@types/ApiWhatsappResponseError';
import { EntityNotFound } from './errors/EntityNotFound';

@Injectable()
export class WhatsappRemovePhoneNumberIntegrateUseCase {
  private readonly logger = new Logger(
    'WhatsappRemovePhoneNumberIntegrateUseCase',
  );

  constructor(
    @Inject(CONNECTED_PHONES_REPOSITORY_TOKEN)
    private connectedPhonesRepository: ConnectedPhonesRepositoryInterface,
    @Inject(API_WHATSAPP_TOKEN)
    private apiWhatsappService: ApiWhatsappInterface,
  ) {}

  async execute(id: string, user_id: string) {
    const connected_phones = await this.connectedPhonesRepository.getOne({
      id,
      user_id,
    });

    if (!connected_phones) {
      throw new EntityNotFound();
    }

    try {
      await this.deleteWebhooksRegister(
        connected_phones.whatsapp_access_token,
        connected_phones.whatsapp_waba_id,
      );

      await this.deletePhoneNumberRegister(
        connected_phones.whatsapp_access_token,
        connected_phones.whatsapp_phone_number_id,
      );
    } catch (_error: unknown) {
      const { error, is_axios_error } = getErrorResData(_error);

      this.logger.error(
        'Error calling Whatsapp remove integration: ' + JSON.stringify(error),
      );

      if (is_axios_error) {
        const whatsapp_error_code = (error as ApiWhatsappResponseErrorInterface)
          ?.error?.code;

        switch (whatsapp_error_code) {
          default:
            throw new ApiWhatsappCallError();
        }
      }

      throw error;
    }

    await this.connectedPhonesRepository.deletePhoneNumber(
      connected_phones.id,
      user_id,
    );
  }

  async deleteWebhooksRegister(access_token: string, whatsapp_waba_id: string) {
    await this.apiWhatsappService.deleteWebhooksRegister(
      access_token,
      whatsapp_waba_id,
    );
  }

  async deletePhoneNumberRegister(
    access_token: string,
    phone_number_id: string,
  ) {
    await this.apiWhatsappService.deletePhoneNumberRegister(
      access_token,
      phone_number_id,
    );
  }
}
