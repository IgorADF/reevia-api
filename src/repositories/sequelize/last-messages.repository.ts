import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import {
  LastMessages,
  LastMessagesCreationAttributes,
} from '@/database/models/last-messages.model';
import { LastMessagesRepositoryInterface } from '../interfaces/last-messages.interface';
import { Transaction } from 'sequelize';
import { Op } from 'sequelize';
import { getZoneNowDatetime } from '@/utils/date';

const defaultLimtToGetLastMessages = 25;

@Injectable()
export class SequelizeLastMessagesRepository
  implements LastMessagesRepositoryInterface
{
  constructor(
    @InjectModel(LastMessages)
    private lastMessagesModel: typeof LastMessages,
  ) {}

  async create(
    data: LastMessagesCreationAttributes[],
    transaction: Transaction | undefined | null,
  ) {
    await this.lastMessagesModel.bulkCreate(data, { transaction });
  }

  async getLastMessages(
    {
      receiving_phone_number,
      send_phone_number,
    }: {
      send_phone_number: string;
      receiving_phone_number: string;
    },
    transaction: Transaction | undefined | null,
  ) {
    let messages = await this.lastMessagesModel.findAll({
      where: {
        send_phone_number,
        receiving_phone_number,
      },
      order: [['createdAt', 'DESC']],
      limit: defaultLimtToGetLastMessages,
      transaction,
    });

    messages = messages.map((e) => e.toJSON());

    return messages;
  }

  async removePastData() {
    const defaultHoursLimit = 24;
    const limitDate = getZoneNowDatetime()
      .plus({ hours: -1 * defaultHoursLimit })
      .toJSDate();

    await this.lastMessagesModel.destroy({
      where: { createdAt: { [Op.lte]: limitDate } },
    });
  }
}
