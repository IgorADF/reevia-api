import { Injectable } from '@nestjs/common';
import { ConnectedPhonesRepositoryInterface } from '../interfaces/connected-phones.interface';
import { InjectModel } from '@nestjs/sequelize';
import {
  ConnectedPhones,
  ConnectedPhonesAttributesWithUser,
  ConnectedPhonesAttributesWithUserWithAgenda,
  ConnectedPhonesCreationAttributes,
  ConnectedPhonesPartialAttributes,
} from '@/database/models/connected-phones.model';
import { User } from '@/database/models/user.model';
import { Agenda } from '@/database/models/agendas';

@Injectable()
export class SequelizeConnectedPhonesRepository
  implements ConnectedPhonesRepositoryInterface
{
  constructor(
    @InjectModel(ConnectedPhones)
    private connectedPhonesModel: typeof ConnectedPhones,
  ) {}

  async getOne({ id, user_id }: ConnectedPhonesPartialAttributes) {
    const connectedPhone = await this.connectedPhonesModel.findOne({
      where: { id, user_id },
    });

    return connectedPhone ? connectedPhone.toJSON() : null;
  }

  async getPhoneNumberData(whatsapp_phone_number_id: string) {
    const connectedPhone = await this.connectedPhonesModel.findOne({
      where: {
        whatsapp_phone_number_id,
      },
      include: [
        {
          model: User,
          required: true,
        },
      ],
    });

    if (!connectedPhone)
      return {
        connectedPhone: null,
        user: null,
        agendaConfigs: null,
      };

    const _connectedPhone =
      connectedPhone.toJSON<ConnectedPhonesAttributesWithUser>();

    return {
      connectedPhone: _connectedPhone,
      user: _connectedPhone.user,
    };
  }

  async upsetOnWhatsappPhoneId(data: ConnectedPhonesCreationAttributes) {
    const connectedPhone = await this.connectedPhonesModel.findOne({
      where: {
        whatsapp_phone_number_id: data.whatsapp_phone_number_id,
      },
    });

    if (connectedPhone) {
      await connectedPhone.update(data, {
        where: {
          whatsapp_phone_number_id: data.whatsapp_phone_number_id,
        },
      });
    } else {
      await this.connectedPhonesModel.create(data);
    }
  }

  async listByUserId(user_id: string) {
    const connected_phones = await this.connectedPhonesModel.findAll({
      where: { user_id },
    });

    return connected_phones.map((e) => e.toJSON());
  }

  async deletePhoneNumber(id: string, user_id: string) {
    await this.connectedPhonesModel.destroy({
      where: { user_id, id: id },
    });
  }

  async getAgendaFromWhatsappPhoneNumberId(whatsapp_phone_number_id: string) {
    const connected_phone = await this.connectedPhonesModel.findOne({
      where: {
        whatsapp_phone_number_id,
      },
      include: [
        {
          model: User,
          required: true,
          include: [
            {
              model: Agenda,
              required: true,
            },
          ],
        },
      ],
    });

    if (!connected_phone) {
      return null;
    }

    const _connected_phone = connected_phone.toJSON();

    return (_connected_phone as ConnectedPhonesAttributesWithUserWithAgenda)
      .user.agenda;
  }
}
