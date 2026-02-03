import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import {
  ApiWhatsappInterface,
  GetAuthTokenFromTempInterface,
  GetPhoneNumberInformationInterface,
  SuccessCallInterface,
} from './api-whatsapp.interface';
import { firstValueFrom } from 'rxjs';
import { ApiWhatsappGenericCallError } from './api-call-generic-error';
import { ConfigService } from '@nestjs/config';
import { Env } from '@/env/env';

class MockWhatsappApiError extends Error {}

@Injectable()
export class ApiWhatsappService implements ApiWhatsappInterface {
  private readonly logger = new Logger('ApiWhatsappService');

  constructor(
    private readonly httpService: HttpService,
    private configService: ConfigService<Env, true>,
  ) {
    const should_mock_whatsapp_api_responses = this.configService.get(
      'SHOULD_MOCK_WHATSAPP_API_RESPONSES',
      {
        infer: true,
      },
    );

    if (should_mock_whatsapp_api_responses === true) {
      this.httpService.axiosRef.interceptors.request.use((config) => {
        return Promise.reject(new MockWhatsappApiError());
      });

      this.httpService.axiosRef.interceptors.response.use(
        (response) => {
          return response;
        },
        (error) => {
          if (error instanceof MockWhatsappApiError) {
            return {
              data: { success: true },
              status: 200,
              statusText: 'OK',
              headers: {},
            };
          }

          return Promise.reject(
            new Error('MockWhatsappApiError is not configured correct'),
          );
        },
      );
    }
  }

  private createReqAuthHeader(auth_token: string) {
    return {
      Authorization: `Bearer ${auth_token}`,
    };
  }

  async getAuthTokenFromTemp(
    code: string,
    client_id: string,
    client_secret: string,
  ) {
    const response = await firstValueFrom(
      this.httpService.get<GetAuthTokenFromTempInterface>(
        '/oauth/access_token',
        {
          params: { code, client_id, client_secret },
        },
      ),
    );

    if (response.status !== 200) {
      throw new ApiWhatsappGenericCallError();
    }

    return response.data;
  }

  async registerPhoneNumber(
    auth_token: string,
    phone_number_id: string,
    phone_number_pin: string,
  ) {
    const response = await firstValueFrom(
      this.httpService.post<SuccessCallInterface>(
        `/${phone_number_id}/register`,
        {
          messaging_product: 'whatsapp',
          pin: phone_number_pin,
        },
        {
          headers: this.createReqAuthHeader(auth_token),
        },
      ),
    );

    if (!response.data.success) {
      throw new ApiWhatsappGenericCallError();
    }
  }

  async deletePhoneNumberRegister(auth_token: string, phone_number_id: string) {
    await firstValueFrom(
      this.httpService.post<SuccessCallInterface>(
        `/${phone_number_id}/deregister`,
        null,
        {
          headers: this.createReqAuthHeader(auth_token),
        },
      ),
    );
  }

  async registerWebhooks(auth_token: string, waba_id: string) {
    const response = await firstValueFrom(
      this.httpService.post<SuccessCallInterface>(
        `/${waba_id}/subscribed_apps`,
        null,
        {
          headers: this.createReqAuthHeader(auth_token),
        },
      ),
    );

    if (!response.data.success) {
      throw new ApiWhatsappGenericCallError();
    }
  }

  async deleteWebhooksRegister(auth_token: string, waba_id: string) {
    await firstValueFrom(
      this.httpService.delete(`/${waba_id}/subscribed_apps`, {
        headers: this.createReqAuthHeader(auth_token),
      }),
    );
  }

  async getPhoneNumberInformation(auth_token: string, phone_number_id: string) {
    const fields =
      'verified_name,code_verification_status,display_phone_number,name_status';

    const response = await firstValueFrom(
      this.httpService.get<GetPhoneNumberInformationInterface>(
        `/${phone_number_id}`,
        {
          headers: this.createReqAuthHeader(auth_token),
          params: {
            fields,
          },
        },
      ),
    );

    if (response.status !== 200) {
      throw new ApiWhatsappGenericCallError();
    }

    return response.data;
  }

  async sendTextMessage(
    auth_token: string,
    phone_number_id: string,
    phone_number_to_receive_message: string,
    body_text_message: string,
  ) {
    const body = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: phone_number_to_receive_message,
      type: 'text',
      text: {
        body: body_text_message,
      },
    };

    const response = await firstValueFrom(
      this.httpService.post(`/${phone_number_id}/messages`, body, {
        headers: this.createReqAuthHeader(auth_token),
      }),
    );

    if (response.status !== 200) {
      throw new ApiWhatsappGenericCallError();
    }
  }
}
