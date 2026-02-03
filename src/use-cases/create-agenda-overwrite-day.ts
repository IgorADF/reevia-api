import { Inject, Injectable } from '@nestjs/common';
import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';
import { DateTime } from 'luxon';
import {
  AGENDA_OVERWRITE_DAYS_REPOSITORY_TOKEN,
  AgendaOverwriteDaysRepositoryInterface,
} from '@/repositories/interfaces/agenda-overwrite-days.interface';
import {
  AGENDA_RULES_REPOSITORY_TOKEN,
  AgendaRulesRepositoryInterface,
} from '@/repositories/interfaces/agenda-rules.interface';
import { EntityNotFound } from './errors/EntityNotFound';
import { getZoneNowDatetime, DefaultDateOnlyFormat } from '@/utils/date';
import { InvalidCreationData } from './errors/InvalidCreationData';
import { AgendaOverwriteDaysCreationAttributes } from '@/database/models/agenda-overwrite-days';
import { EntityAlreadyExists } from './errors/EntityAlreadyExists';
import {
  AGENDA_REPOSITORY_TOKEN,
  AgendaRepositoryInterface,
} from '@/repositories/interfaces/agenda.interface';
import { ValidateAgendaPeriod } from './validate-agenda-period';

export const OverwriteDaySchema = z
  .object({
    day: z
      .string()
      .refine(
        (value) => DateTime.fromFormat(value, DefaultDateOnlyFormat).isValid,
      ),
    is_available: z.boolean(),
    first_period_start: z
      .string()
      .optional()
      .refine((value) => ValidateAgendaPeriod.execute(value)),
    first_period_end: z
      .string()
      .optional()
      .refine((value) => ValidateAgendaPeriod.execute(value)),
    has_second_period: z.boolean(),
    second_period_start: z
      .string()
      .optional()
      .refine((value) => ValidateAgendaPeriod.execute(value)),
    second_period_end: z
      .string()
      .optional()
      .refine((value) => ValidateAgendaPeriod.execute(value)),
  })
  .refine((value) => {
    if (
      value.is_available &&
      (!value.first_period_start || !value.first_period_end)
    ) {
      return false;
    }

    return true;
  })
  .refine((value) => {
    if (
      value.is_available &&
      value.has_second_period &&
      (!value.second_period_start || !value.second_period_end)
    ) {
      return false;
    }

    return true;
  })
  .transform((value) => {
    if (!value.is_available) {
      value.first_period_start = undefined;
      value.first_period_end = undefined;
      value.has_second_period = false;
    }

    if (!value.has_second_period) {
      value.second_period_start = undefined;
      value.second_period_end = undefined;
    }

    return value;
  });

export const CreateAgendaOverwriteDaySchema = z.object({
  agenda_id: z.string(),
  overwrite_days: z.array(OverwriteDaySchema),
});

export class CreateAgendaOverwriteDayDto extends createZodDto(
  CreateAgendaOverwriteDaySchema,
) {}

@Injectable()
export class CreateAgendaOverwriteDayUseCase {
  constructor(
    @Inject(AGENDA_OVERWRITE_DAYS_REPOSITORY_TOKEN)
    private agendaOverwriteDaysRepository: AgendaOverwriteDaysRepositoryInterface,
    @Inject(AGENDA_RULES_REPOSITORY_TOKEN)
    private agendaRulesRepository: AgendaRulesRepositoryInterface,
    @Inject(AGENDA_REPOSITORY_TOKEN)
    private agendaRepository: AgendaRepositoryInterface,
  ) {}

  async execute(
    { agenda_id, overwrite_days }: CreateAgendaOverwriteDayDto,
    user_id: string,
  ) {
    const agenda_rule = await this.agendaRulesRepository.getOne({
      agenda_id,
    });

    if (!agenda_rule) {
      throw new EntityNotFound();
    }

    const agenda = await this.agendaRepository.getWithUser(
      {
        id: agenda_rule.agenda_id,
      },
      { id: user_id },
    );

    if (!agenda) {
      throw new EntityNotFound();
    }

    const formatted_overwrite_days = await this.formatAndValidateOverwriteDays(
      {
        overwrite_days,
        agenda_id,
      },
      agenda_rule.id,
    );

    await this.agendaOverwriteDaysRepository.create(formatted_overwrite_days);
  }

  private async formatAndValidateOverwriteDays(
    { overwrite_days }: CreateAgendaOverwriteDayDto,
    agenda_rule_id: string,
  ) {
    const formatted_overwrite_days: AgendaOverwriteDaysCreationAttributes[] =
      [];

    const now_utc = getZoneNowDatetime().startOf('day').toMillis();

    overwrite_days.forEach((e) => {
      const overwrite_utc_day_millis = DateTime.fromFormat(
        e.day,
        DefaultDateOnlyFormat,
      )
        .toUTC()
        .startOf('day')
        .toMillis();

      if (overwrite_utc_day_millis < now_utc) {
        throw new InvalidCreationData();
      }

      formatted_overwrite_days.push({
        ...e,
        agenda_rule_id,
      });
    });

    await this.validateExistingOverwriteDays(formatted_overwrite_days);

    return formatted_overwrite_days;
  }

  private async validateExistingOverwriteDays(
    overwrite_days: AgendaOverwriteDaysCreationAttributes[],
  ) {
    const array_filter = overwrite_days.map((e) => {
      return {
        day: DateTime.fromFormat(e.day, DefaultDateOnlyFormat).toJSDate(),
        agenda_rule_id: e.agenda_rule_id,
      };
    });

    const overwrite =
      await this.agendaOverwriteDaysRepository.getOneFromDays(array_filter);

    if (overwrite) {
      throw new EntityAlreadyExists();
    }
  }
}
