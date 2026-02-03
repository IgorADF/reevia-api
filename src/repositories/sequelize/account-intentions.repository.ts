import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { AccountIntetionsRepositoryInterface } from '../interfaces/account-intentions.interface';
import {
  AccountIntentions,
  AccountIntentionsCreationAttributes,
  AccountIntentionsPartialAttributes,
  AccountIntentionsUpdateAttributes,
} from '@/database/models/account-intentions.model';

import { getZoneNowDatetime } from '@/utils/date';
import { Op } from 'sequelize';

@Injectable()
export class SequelizeAccountIntetions
  implements AccountIntetionsRepositoryInterface
{
  constructor(
    @InjectModel(AccountIntentions)
    private accountIntentionsModel: typeof AccountIntentions,
  ) {}

  async create(data: AccountIntentionsCreationAttributes) {
    const newData = await this.accountIntentionsModel.create(data);
    return newData.toJSON();
  }

  async destroy(where: AccountIntentionsPartialAttributes) {
    await this.accountIntentionsModel.destroy({ where });
  }

  async get(where: AccountIntentionsPartialAttributes) {
    return await this.accountIntentionsModel.findOne({ where });
  }

  async update(data: AccountIntentionsUpdateAttributes, id: string) {
    await this.accountIntentionsModel.update(data, { where: { id } });
  }

  async removePastData() {
    const now = getZoneNowDatetime().toJSDate();
    await this.accountIntentionsModel.destroy({
      where: { expire_dt: { [Op.lte]: now } },
    });
  }
}
