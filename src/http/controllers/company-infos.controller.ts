import { Body, Controller, Get, HttpCode, Post, Req } from '@nestjs/common';
import { ZodValidationPipe } from '../pipes/zod-validation.pipe';
import { UseAuthGuard } from '../guards/auth.guard';
import {
  UpsertUserCompanyInfosDto,
  UpsertUserCompanyInfosRulesSchema,
  UpsertUserCompanyInfosUseCase,
} from '@/use-cases/upsert-user-company-infos';
import { RequestAuthUser } from '@/@types/RequestAuthUser';
import { GetUserCompanyInfosUseCase } from '@/use-cases/get-user-compay-infos';

@Controller('/company-infos')
export class CompanyInfosController {
  constructor(
    private upsertCompanyInfosUseCase: UpsertUserCompanyInfosUseCase,
    private getUserCompanyInfosUseCase: GetUserCompanyInfosUseCase,
  ) {}

  @Get()
  @UseAuthGuard()
  async get(@Req() req: RequestAuthUser) {
    return await this.getUserCompanyInfosUseCase.execute(req.user_id);
  }

  @Post()
  @HttpCode(200)
  @UseAuthGuard()
  async upsert(
    @Body(new ZodValidationPipe(UpsertUserCompanyInfosRulesSchema))
    body: UpsertUserCompanyInfosDto,
    @Req() req: RequestAuthUser,
  ) {
    await this.upsertCompanyInfosUseCase.execute(body, req.user_id);
  }
}
