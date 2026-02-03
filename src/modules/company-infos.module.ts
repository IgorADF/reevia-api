import { Module } from '@nestjs/common';
import { AuthModule } from './auth.module';
import { CompanyInfosController } from '@/http/controllers/company-infos.controller';
import { UpsertUserCompanyInfosUseCase } from '@/use-cases/upsert-user-company-infos';
import { COMPANY_INFOS_REPOSITORY_TOKEN } from '@/repositories/interfaces/company-infos.interface';
import { SequelizeCompanyInfosRepository } from '@/repositories/sequelize/company-infos.repository';
import { GetUserCompanyInfosUseCase } from '@/use-cases/get-user-compay-infos';

@Module({
  imports: [AuthModule],
  controllers: [CompanyInfosController],
  providers: [
    GetUserCompanyInfosUseCase,
    UpsertUserCompanyInfosUseCase,
    {
      provide: COMPANY_INFOS_REPOSITORY_TOKEN,
      useClass: SequelizeCompanyInfosRepository,
    },
  ],
  exports: [
    GetUserCompanyInfosUseCase,
    {
      provide: COMPANY_INFOS_REPOSITORY_TOKEN,
      useClass: SequelizeCompanyInfosRepository,
    },
  ],
})
export class CompanyInfosModule {}
