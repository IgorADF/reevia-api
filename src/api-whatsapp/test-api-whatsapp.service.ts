import { Injectable } from '@nestjs/common';
import {
  ApiWhatsappInterface,
  GetAuthTokenFromTempInterface,
  GetPhoneNumberInformationInterface,
} from './api-whatsapp.interface';

@Injectable()
export class TestApiWhatsappService implements ApiWhatsappInterface {
  async processUserInput() {
    return { message: 'Default message' };
  }

  async deletePhoneNumberRegister(
    auth_token: string,
    phone_number_id: string,
  ) {}

  async deleteWebhooksRegister(auth_token: string, waba_id: string) {}

  getAuthTokenFromTemp: (
    code: string,
    client_id: string,
    client_secret: string,
  ) => Promise<GetAuthTokenFromTempInterface>;

  getPhoneNumberInformation: (
    auth_token: string,
    phone_number_id: string,
  ) => Promise<GetPhoneNumberInformationInterface>;

  async registerPhoneNumber(
    auth_token: string,
    phone_number_id: string,
    phone_number_pin: string,
  ) {}

  async registerWebhooks(auth_token: string, waba_id: string) {}

  async sendTextMessage(
    auth_token: string,
    phone_number_id: string,
    phone_number_to_receive_message: string,
    body_text_message: string,
  ) {}
}
