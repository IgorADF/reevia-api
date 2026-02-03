import { Inject, Injectable } from '@nestjs/common';
import { EntityNotFound } from './errors/EntityNotFound';
import {
  COMPANY_INFOS_REPOSITORY_TOKEN,
  CompanyInfosRepositoryInterface,
} from '@/repositories/interfaces/company-infos.interface';

@Injectable()
export class GetUserCompanyInfosUseCase {
  constructor(
    @Inject(COMPANY_INFOS_REPOSITORY_TOKEN)
    private companyInfosRepository: CompanyInfosRepositoryInterface,
  ) {}

  async execute(user_id: string) {
    const company_infos =
      await this.companyInfosRepository.getByUserId(user_id);

    if (!company_infos) {
      throw new EntityNotFound();
    }

    return company_infos;
  }
}
