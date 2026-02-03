import { Inject, Injectable, Logger } from '@nestjs/common';
import {
  LOGS_REPOSITORY_TOKEN,
  LogsRepositoryInterface,
} from '@/repositories/interfaces/logs.interface';
import {
  API_WHATSAPP_TOKEN,
  ApiWhatsappInterface,
} from '@/api-whatsapp/api-whatsapp.interface';
import { serializeError } from '@/utils/errors';

export type WhatsappSendMessageDto = {
  auth_token: string;
  phone_number_id: string;
  phone_number_to_receive_message: string;
  body_text_message: string;
};

@Injectable()
export class WhatsappSendMessageUseCase {
  private readonly logger = new Logger('WhatsappSendMessageUseCase');

  constructor(
    @Inject(LOGS_REPOSITORY_TOKEN)
    private logsRepository: LogsRepositoryInterface,
    @Inject(API_WHATSAPP_TOKEN)
    private apiWhatsapp: ApiWhatsappInterface,
  ) {}

  async execute(data: WhatsappSendMessageDto) {
    try {
      await this.createLog(data, false);

      const {
        auth_token,
        phone_number_id,
        phone_number_to_receive_message,
        body_text_message,
      } = data;

      await this.apiWhatsapp.sendTextMessage(
        auth_token,
        phone_number_id,
        phone_number_to_receive_message,
        body_text_message,
      );
    } catch (error) {
      const serialized_error = JSON.stringify(serializeError(error));
      this.logger.error(serialized_error);
      await this.createLog(serialized_error, true);
      throw error;
    }
  }

  async createLog(data: unknown, is_error: boolean) {
    this.logger.log('Sending whatsapp message');

    await this.logsRepository.create({
      data: JSON.stringify(data),
      from: 'WhatsappSendMessageUseCase',
      is_error,
    });
  }
}
