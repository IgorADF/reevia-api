import { createToken } from '@/utils/nest';

export const API_WHATSAPP_TOKEN = createToken('API_WHATSAPP');

export interface GetAuthTokenFromTempInterface {
  access_token: string;
  token_type: string;
}

export interface GetPhoneNumberInformationInterface {
  verified_name: string;
  code_verification_status: string;
  display_phone_number: string;
  name_status: string;
}

export interface SuccessCallInterface {
  success: boolean;
}

export interface ApiWhatsappInterface {
  getAuthTokenFromTemp: (
    code: string,
    client_id: string,
    client_secret: string,
  ) => Promise<GetAuthTokenFromTempInterface>;

  registerPhoneNumber: (
    auth_token: string,
    phone_number_id: string,
    phone_number_pin: string,
  ) => Promise<void>;

  deletePhoneNumberRegister: (
    auth_token: string,
    phone_number_id: string,
  ) => Promise<void>;

  registerWebhooks: (auth_token: string, waba_id: string) => Promise<void>;

  deleteWebhooksRegister: (
    auth_token: string,
    waba_id: string,
  ) => Promise<void>;

  getPhoneNumberInformation: (
    auth_token: string,
    phone_number_id: string,
  ) => Promise<GetPhoneNumberInformationInterface>;

  sendTextMessage: (
    auth_token: string,
    phone_number_id: string,
    phone_number_to_receive_message: string,
    body_text_message: string,
  ) => Promise<void>;
}
