import { Inject, Injectable, Logger } from '@nestjs/common';
import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';
import {
  CONNECTED_PHONES_REPOSITORY_TOKEN,
  ConnectedPhonesRepositoryInterface,
} from '@/repositories/interfaces/connected-phones.interface';
import { API_WHATSAPP_TOKEN } from '@/api-whatsapp/api-whatsapp.interface';
import { ApiWhatsappService } from '@/api-whatsapp/api-whatsapp.service';
import { ConfigService } from '@nestjs/config';
import { Env } from '@/env/env';
import { ApiWhatsappCallError } from './errors/api-whatsapp/ApiWhatsappCallError';
import { getErrorResData } from '@/utils/axios';
import { ApiWhatsappResponseErrorInterface } from '@/@types/ApiWhatsappResponseError';
import { EApiWhatsappErrors } from '@/enums/EApiWhatsappErrors';
import { PhoneNumberTooManyRequests } from './errors/api-whatsapp/PhoneNumberTooManyRequests';
import { TwoStepVerificationPINMismatch } from './errors/api-whatsapp/TwoStepVerificationPINMismatch';
import { ReverificationNeeded } from './errors/api-whatsapp/ReverificationNeeded';
import { ConnectedPhonesCreationAttributes } from '@/database/models/connected-phones.model';
import {
  LOGS_REPOSITORY_TOKEN,
  LogsRepositoryInterface,
} from '@/repositories/interfaces/logs.interface';

export const WhatsappIntegratePhoneNumberSchema = z.object({
  whatsapp_business_id: z.string().min(1),
  whatsapp_waba_id: z.string().min(1),
  whatsapp_phone_number_id: z.string().min(1),
  whatsapp_temp_token: z.string().min(1),
  whatsapp_phone_pin: z
    .string()
    .length(6, { message: 'Must be exactly 6 characters long' })
    .regex(/^\d{6}$/, { message: 'Must contain only numbers' }),
});

export class WhatsappIntegratePhoneNumberDto extends createZodDto(
  WhatsappIntegratePhoneNumberSchema,
) {}

@Injectable()
export class WhatsappIntegratePhoneNumberUseCase {
  private readonly logger = new Logger('WhatsappIntegratePhoneNumberUseCase');

  constructor(
    @Inject(CONNECTED_PHONES_REPOSITORY_TOKEN)
    private connectedPhonesRepository: ConnectedPhonesRepositoryInterface,
    @Inject(API_WHATSAPP_TOKEN)
    private apiWhatsappService: ApiWhatsappService,
    private configService: ConfigService<Env, true>,
    @Inject(LOGS_REPOSITORY_TOKEN)
    private logsRepository: LogsRepositoryInterface,
  ) {}

  async execute(data: WhatsappIntegratePhoneNumberDto, user_id: string) {
    try {
      await this.createLog(
        data,
        'WhatsappIntegratePhoneNumberUseCase - Initial Data',
      );

      const {
        whatsapp_business_id,
        whatsapp_phone_number_id,
        whatsapp_waba_id,
        whatsapp_temp_token,
        whatsapp_phone_pin,
      } = data;

      const app_id = this.configService.get<string>('WHATSAPP_APP_ID');
      const app_secret = this.configService.get<string>('WHATSAPP_APP_SECRET');

      const { access_token } =
        await this.apiWhatsappService.getAuthTokenFromTemp(
          whatsapp_temp_token,
          app_id,
          app_secret,
        );

      if (!access_token) throw new ApiWhatsappCallError();

      await this.createLog(
        { access_token },
        'WhatsappIntegratePhoneNumberUseCase - Access Token',
      );

      const {
        display_phone_number,
        verified_name,
        code_verification_status,
        name_status,
      } = await this.getPhoneNumberInformation(
        access_token,
        whatsapp_phone_number_id,
      );

      await this.apiWhatsappService.registerWebhooks(
        access_token,
        whatsapp_waba_id,
      );

      await this.registerPhoneNumber(
        access_token,
        whatsapp_phone_number_id,
        whatsapp_phone_pin,
        whatsapp_waba_id,
      );

      await this.upsetOnWhatsappPhoneId({
        whatsapp_business_id,
        whatsapp_phone_number_id,
        whatsapp_waba_id,
        whatsapp_access_token: access_token,
        phone_number: display_phone_number,
        name: verified_name,
        whatsapp_code_verification_status: code_verification_status,
        whatsapp_display_name_status: name_status,
        user_id,
      });
    } catch (error: unknown) {
      this.handleExecutionError(error);
    }
  }

  async createLog(data: unknown, from: string) {
    try {
      const stringify = JSON.stringify(data);

      this.logger.log('Connected phone data: ' + stringify);

      await this.logsRepository.create({
        data: stringify,
        from,
        is_error: false,
      });
      return { success: true };
    } catch {
      return { success: false };
    }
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

  async registerPhoneNumber(
    access_token: string,
    whatsapp_phone_number_id: string,
    whatsapp_phone_pin: string,
    whatsapp_waba_id: string,
  ) {
    try {
      await this.apiWhatsappService.registerPhoneNumber(
        access_token,
        whatsapp_phone_number_id,
        whatsapp_phone_pin,
      );
    } catch (error) {
      try {
        await this.deleteWebhooksRegister(access_token, whatsapp_waba_id);
      } finally {
        throw error;
      }
    }
  }

  async getPhoneNumberInformation(
    access_token: string,
    whatsapp_phone_number_id: string,
  ) {
    try {
      const {
        display_phone_number,
        verified_name,
        code_verification_status,
        name_status,
      } = await this.apiWhatsappService.getPhoneNumberInformation(
        access_token,
        whatsapp_phone_number_id,
      );

      return {
        display_phone_number: display_phone_number || undefined,
        verified_name: verified_name || undefined,
        code_verification_status: code_verification_status || undefined,
        name_status: name_status || undefined,
      };
    } catch {
      return {
        display_phone_number: undefined,
        verified_name: undefined,
        code_verification_status: undefined,
        name_status: undefined,
      };
    }
  }

  async upsetOnWhatsappPhoneId(data: ConnectedPhonesCreationAttributes) {
    try {
      await this.connectedPhonesRepository.upsetOnWhatsappPhoneId(data);
    } catch (error) {
      const {
        whatsapp_access_token,
        whatsapp_waba_id,
        whatsapp_phone_number_id,
      } = data;

      try {
        await this.deleteWebhooksRegister(
          whatsapp_access_token,
          whatsapp_waba_id,
        );

        await this.deletePhoneNumberRegister(
          whatsapp_access_token,
          whatsapp_phone_number_id,
        );
      } finally {
        throw error;
      }
    }
  }

  handleExecutionError(_error: unknown) {
    const { error, is_axios_error } = getErrorResData(_error);

    this.logger.error(
      'Error calling Whatsapp Integration: ' + JSON.stringify(error),
    );

    if (is_axios_error) {
      const whatsapp_error_code = (error as ApiWhatsappResponseErrorInterface)
        ?.error?.code;

      switch (whatsapp_error_code) {
        case EApiWhatsappErrors.PHONE_NUMBER_TOO_MANY_REQUESTS:
          throw new PhoneNumberTooManyRequests();

        case EApiWhatsappErrors.TWO_STEP_PIN_MISMATCH:
          throw new TwoStepVerificationPINMismatch();

        case EApiWhatsappErrors.RE_VERIFICATION_NEEDED:
          throw new ReverificationNeeded();

        default:
          throw new ApiWhatsappCallError();
      }
    }

    throw error;
  }
}
