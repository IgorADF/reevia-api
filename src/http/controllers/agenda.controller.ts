import {
  UpsertAgendaRulesDto,
  UpsertAgendaRulesSchema,
  UpsertAgendaRulesUseCase,
} from '@/use-cases/upsert-agenda-rules';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { ZodValidationPipe } from '../pipes/zod-validation.pipe';
import { RequestAuthUser } from '@/@types/RequestAuthUser';
import { GetAgendaRulesUseCase } from '@/use-cases/get-agenda-rules';
import { GetAvailableSchedulesUseCase } from '@/use-cases/get-available-schedules';
import {
  CreateAgendaOverwriteDayDto,
  CreateAgendaOverwriteDaySchema,
  CreateAgendaOverwriteDayUseCase,
} from '@/use-cases/create-agenda-overwrite-day';
import {
  CreatePublicAgendaScheduleDto,
  CreatePublicAgendaScheduleSchema,
  CreatePublicAgendaScheduleUseCase,
} from '@/use-cases/create-public-agenda-schedule';
import { GetAllSchedulesUseCase } from '@/use-cases/get-all-schedules';
import { GetAgendaOverwritesUseCase } from '@/use-cases/get-agenda-overwrites';
import {
  CreateAgendaScheduleDto,
  CreateAgendaScheduleSchema,
  CreateAgendaScheduleUseCase,
} from '@/use-cases/create-agenda-schedule';
import { RemoveAgendaScheduleUseCase } from '@/use-cases/remove-agenda-schedule';
import { RemoveAgendaOverwriteDayUseCase } from '@/use-cases/remove-agenda-overwrite-day';
import { RemoveAgendaScheduleToPhoneNumberUseCase } from '@/use-cases/remove-agenda-schedule-to-phone-number';
import { UseAuthGuard } from '../guards/auth.guard';
import { InvalidQueryParam } from '@/use-cases/errors/InvalidQueryParam';
import { GetSchedulesByPhoneNumberUseCase } from '@/use-cases/get-schedules-by-phone-number';

@Controller('/agenda')
export class AgendaController {
  constructor(
    private upsertAgendaRulesUseCase: UpsertAgendaRulesUseCase,
    private getAgendaRulesUseCase: GetAgendaRulesUseCase,
    private getAvailableSchedulesUseCase: GetAvailableSchedulesUseCase,
    private createAgendaOverwriteDayUseCase: CreateAgendaOverwriteDayUseCase,
    private getAllSchedulesUseCase: GetAllSchedulesUseCase,
    private getAgendaOverwritesUseCase: GetAgendaOverwritesUseCase,
    private createAgendaScheduleUseCase: CreateAgendaScheduleUseCase,
    private createPublicAgendaScheduleUseCase: CreatePublicAgendaScheduleUseCase,
    private removeAgendaScheduleUseCase: RemoveAgendaScheduleUseCase,
    private removeAgendaOverwriteDayUseCase: RemoveAgendaOverwriteDayUseCase,
    private removeAgendaScheduleToPhoneNumberUseCase: RemoveAgendaScheduleToPhoneNumberUseCase,
    private getSchedulesByPhoneNumberUseCase: GetSchedulesByPhoneNumberUseCase,
  ) {}

  @Get()
  @UseAuthGuard()
  async get(@Req() req: RequestAuthUser) {
    return await this.getAgendaRulesUseCase.execute(req.user_id);
  }

  @Post()
  @HttpCode(200)
  @UseAuthGuard()
  async upsert(
    @Body(new ZodValidationPipe(UpsertAgendaRulesSchema))
    body: UpsertAgendaRulesDto,
    @Req() req: RequestAuthUser,
  ) {
    await this.upsertAgendaRulesUseCase.execute(body, req.user_id);
  }

  @Get('/overwrites/:agenda_id')
  @UseAuthGuard()
  async overwrites(
    @Param('agenda_id') agenda_id: string,
    @Req() req: RequestAuthUser,
  ) {
    return await this.getAgendaOverwritesUseCase.execute(
      agenda_id,
      req.user_id,
    );
  }

  @Get('/schedules/:agenda_id')
  @UseAuthGuard()
  async schedules(
    @Req() req: RequestAuthUser,
    @Param('agenda_id') agenda_id: string,
    @Query('start_time') start_time?: string,
    @Query('end_time') end_time?: string,
  ) {
    if (!start_time || !end_time) {
      throw new InvalidQueryParam();
    }

    return await this.getAllSchedulesUseCase.execute(
      agenda_id,
      req.user_id,
      start_time,
      end_time,
    );
  }

  @Get('/public/:id')
  async getPublic(
    @Param('id')
    id: string,
    @Query('date')
    date?: string,
  ) {
    return await this.getAvailableSchedulesUseCase.execute(id, date);
  }

  @Post('/overwrite')
  @UseAuthGuard()
  @HttpCode(200)
  async createOverwrite(
    @Body(new ZodValidationPipe(CreateAgendaOverwriteDaySchema))
    body: CreateAgendaOverwriteDayDto,
    @Req() req: RequestAuthUser,
  ) {
    await this.createAgendaOverwriteDayUseCase.execute(body, req.user_id);
  }

  @Post('/schedule')
  @HttpCode(200)
  @UseAuthGuard()
  async createSchedule(
    @Body(new ZodValidationPipe(CreateAgendaScheduleSchema))
    body: CreateAgendaScheduleDto,
    @Req() req: RequestAuthUser,
  ) {
    await this.createAgendaScheduleUseCase.execute(body, req.user_id);
  }

  @Post('/public/schedule')
  @HttpCode(200)
  async createPublicSchedule(
    @Body(new ZodValidationPipe(CreatePublicAgendaScheduleSchema))
    body: CreatePublicAgendaScheduleDto,
  ) {
    await this.createPublicAgendaScheduleUseCase.execute(body);
  }

  @Delete('/schedule/:id')
  @HttpCode(200)
  @UseAuthGuard()
  async remove(
    @Param('id')
    id: string,
    @Req() req: RequestAuthUser,
  ) {
    return await this.removeAgendaScheduleUseCase.execute(id, req.user_id);
  }

  @Delete('/overwrite/:id')
  @HttpCode(200)
  @UseAuthGuard()
  async removeOverwrite(
    @Param('id')
    id: string,
    @Req() req: RequestAuthUser,
  ) {
    await this.removeAgendaOverwriteDayUseCase.execute(id, req.user_id);
  }
}
