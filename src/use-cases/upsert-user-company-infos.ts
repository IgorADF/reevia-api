import { Inject, Injectable } from '@nestjs/common';
import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';
import {
  COMPANY_INFOS_REPOSITORY_TOKEN,
  CompanyInfosRepositoryInterface,
} from '@/repositories/interfaces/company-infos.interface';
import { CompanyInfosCreationAttributes } from '@/database/models/company-infos';

export const UpsertUserCompanyInfosRulesSchema = z.object({
  name: z.string().max(255).optional(),
  description: z.string().optional(),
});

export class UpsertUserCompanyInfosDto extends createZodDto(
  UpsertUserCompanyInfosRulesSchema,
) {}

@Injectable()
export class UpsertUserCompanyInfosUseCase {
  constructor(
    @Inject(COMPANY_INFOS_REPOSITORY_TOKEN)
    private companyInfosRepository: CompanyInfosRepositoryInterface,
  ) {}

  async execute(data: UpsertUserCompanyInfosDto, user_id: string) {
    const { description, name } = data;

    const creation_data: CompanyInfosCreationAttributes = {
      description,
      name,
      user_id,
    };

    await this.companyInfosRepository.upsert(creation_data);
  }
}
