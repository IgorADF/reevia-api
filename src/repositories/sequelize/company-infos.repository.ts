import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { CompanyInfosRepositoryInterface } from '../interfaces/company-infos.interface';
import {
  CompanyInfos,
  CompanyInfosCreationAttributes,
} from '@/database/models/company-infos';

@Injectable()
export class SequelizeCompanyInfosRepository
  implements CompanyInfosRepositoryInterface
{
  constructor(
    @InjectModel(CompanyInfos)
    private companyInfosModel: typeof CompanyInfos,
  ) {}

  async getByUserId(user_id: string) {
    const companyInfo = await this.companyInfosModel.findOne({
      where: { user_id },
      raw: true,
    });

    return companyInfo;
  }

  async upsert(data: CompanyInfosCreationAttributes) {
    await this.companyInfosModel.upsert(data, { conflictFields: ['user_id'] });
  }
}
