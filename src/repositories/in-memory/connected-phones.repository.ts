import { Injectable } from '@nestjs/common';
import { ConnectedPhonesRepositoryInterface } from '../interfaces/connected-phones.interface';
import { InMemoryDB } from './db/InMemoryDB';
import { AgendaAttributes } from '@/database/models/agendas';
import {
  ConnectedPhonesCreationAttributes,
  ConnectedPhonesPartialAttributes,
} from '@/database/models/connected-phones.model';

@Injectable()
export class InMemoryConnectedPhonesRepository
  extends InMemoryDB
  implements ConnectedPhonesRepositoryInterface
{
  async getOne({ id, user_id }: ConnectedPhonesPartialAttributes) {
    const connectedPhone = this._getDb().connectedPhones.find(
      (e) => e.id == id && e.user_id == user_id,
    );

    return connectedPhone ? connectedPhone : null;
  }

  async getPhoneNumberData(whatsapp_phone_number_id: string) {
    const connectedPhone = this._getDb().connectedPhones.find(
      (e) => e.whatsapp_phone_number_id == whatsapp_phone_number_id,
    );

    if (!connectedPhone)
      return {
        connectedPhone: null,
        user: null,
        agendaConfigs: null,
      };

    const user = this._getDb().users.find(
      (e) => e.id == connectedPhone.user_id,
    );

    if (!user) throw new Error('User not found to ConnectPhone');

    return {
      connectedPhone,
      user,
    };
  }

  upsetOnWhatsappPhoneId: (
    data: ConnectedPhonesCreationAttributes,
  ) => Promise<void>;

  async listByUserId(user_id: string) {
    return this._getDb().connectedPhones.filter((e) => e.user_id == user_id);
  }

  async deletePhoneNumber(id: string, user_id: string) {
    const connectedPhoneIndex = this._getDb().connectedPhones.findIndex(
      (e) => e.id == id && e.user_id == user_id,
    );

    if (connectedPhoneIndex === -1) return;

    this._getDb().connectedPhones.splice(connectedPhoneIndex, 1);
  }

  getAgendaFromWhatsappPhoneNumberId: (
    whatsapp_phone_number_id: string,
  ) => Promise<AgendaAttributes | null>;
}
