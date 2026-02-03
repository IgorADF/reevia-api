import { AgendaAttributes } from '@/database/models/agendas';
import {
  ConnectedPhonesAttributes,
  ConnectedPhonesCreationAttributes,
  ConnectedPhonesPartialAttributes,
} from '@/database/models/connected-phones.model';
import { UserAttributes } from '@/database/models/user.model';
import { createToken } from '@/utils/nest';

export const CONNECTED_PHONES_REPOSITORY_TOKEN = createToken('ConnectedPhones');

interface FindByPhoneNumberReturn {
  connectedPhone: ConnectedPhonesAttributes | null;
  user: UserAttributes | null;
}

export interface ConnectedPhonesRepositoryInterface {
  getOne: (
    where: ConnectedPhonesPartialAttributes,
  ) => Promise<ConnectedPhonesAttributes | null>;

  getPhoneNumberData: (
    whatsapp_phone_number_id: string,
  ) => Promise<FindByPhoneNumberReturn>;

  listByUserId: (user_id: string) => Promise<ConnectedPhonesAttributes[]>;

  upsetOnWhatsappPhoneId: (
    data: ConnectedPhonesCreationAttributes,
  ) => Promise<void>;

  deletePhoneNumber: (id: string, user_id: string) => Promise<void>;

  getAgendaFromWhatsappPhoneNumberId: (
    whatsapp_phone_number_id: string,
  ) => Promise<AgendaAttributes | null>;
}
