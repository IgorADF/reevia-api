import { faker } from '@faker-js/faker';
import {
  ConnectedPhonesAttributes,
  ConnectedPhonesCreationAttributes,
} from '@/database/models/connected-phones.model';

export interface CreateInterface {
  entity: ConnectedPhonesAttributes;
  creation_obj: ConnectedPhonesCreationAttributes;
}

export function createConnectedPhone(
  creation_obj?: Partial<ConnectedPhonesCreationAttributes>,
): CreateInterface {
  const default_creation_obj: ConnectedPhonesCreationAttributes = {
    phone_number: creation_obj?.phone_number || '47999999999',
    user_id: creation_obj?.user_id || faker.string.uuid(),
    name: creation_obj?.name || 'Número de Teste',
    whatsapp_access_token:
      creation_obj?.whatsapp_access_token || faker.string.uuid(),
    whatsapp_business_id:
      creation_obj?.whatsapp_business_id || faker.string.uuid(),
    whatsapp_phone_number_id:
      creation_obj?.whatsapp_phone_number_id || faker.string.uuid(),
    whatsapp_waba_id: creation_obj?.whatsapp_waba_id || faker.string.uuid(),
  };

  return {
    entity: {
      ...default_creation_obj,
      id: faker.string.uuid(),
      createdAt: new Date(),
      updatedAt: new Date(),
      is_whatsapp_display_name_approved: true,

      ...default_creation_obj,
    },
    creation_obj: default_creation_obj,
  };
}
