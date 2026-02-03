import { Inject, Injectable } from '@nestjs/common';
import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';

import {
  AGENDA_RULES_REPOSITORY_TOKEN,
  AgendaRulesRepositoryInterface,
} from '@/repositories/interfaces/agenda-rules.interface';
import { DateTime } from 'luxon';
import { InvalidCreationData } from './errors/InvalidCreationData';
import { InvalidOrdenation } from './errors/agenda-rules/InvalidOrdenation';
import { InvalidDuration } from './errors/agenda-rules/InvalidDuration';
import { WeekDayRule } from '@/database/models/agenda-rules';
import { getZoneNowDatetime } from '@/utils/date';
import {
  AGENDA_REPOSITORY_TOKEN,
  AgendaRepositoryInterface,
} from '@/repositories/interfaces/agenda.interface';
import { EntityNotFound } from './errors/EntityNotFound';
import {
  periodBreakChar,
  ValidateAgendaPeriod,
} from './validate-agenda-period';

export const UpsertAgendaRulesSchema = z.object({
  agenda_id: z.string().nonempty(),
  duration: z.number().int().min(1),
  timezone: z
    .string()
    .nonempty()
    .refine((e) => DateTime.now().setZone(e).isValid),
  week_day_rules: z.array(
    z
      .object({
        day_of_week: z.number().int().min(0).max(6),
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
      .refine((obj) => {
        if (obj.is_available) {
          if (!obj.first_period_start || !obj.first_period_end) {
            return false;
          }

          if (
            obj.has_second_period &&
            (!obj.second_period_start || !obj.second_period_end)
          ) {
            return false;
          }
        }

        return true;
      })
      .transform((value) => {
        if (!value.is_available) {
          value.first_period_end = undefined;
          value.first_period_start = undefined;

          value.has_second_period = false;
          value.second_period_start = undefined;
          value.second_period_end = undefined;
        } else if (!value.has_second_period) {
          value.second_period_start = undefined;
          value.second_period_end = undefined;
        }

        return value;
      }),
  ),
  max_days_antecedence: z.number().int().min(1).nullable().default(null),
  min_hours_antecedence: z.number().int().min(1).nullable().default(null),
  interval: z.number().int().min(1).nullable().default(null),
});

export class UpsertAgendaRulesDto extends createZodDto(
  UpsertAgendaRulesSchema,
) {}

@Injectable()
export class UpsertAgendaRulesUseCase {
  constructor(
    @Inject(AGENDA_RULES_REPOSITORY_TOKEN)
    private agendaRulesRepository: AgendaRulesRepositoryInterface,
    @Inject(AGENDA_REPOSITORY_TOKEN)
    private agendaRepository: AgendaRepositoryInterface,
  ) {}

  async execute(data: UpsertAgendaRulesDto, user_id: string) {
    const {
      agenda_id,
      duration,
      timezone,
      week_day_rules,
      max_days_antecedence,
      min_hours_antecedence,
      interval,
    } = data;

    const agenda = await this.agendaRepository.getWithUser(
      { id: agenda_id },
      { id: user_id },
    );

    if (!agenda) {
      throw new EntityNotFound();
    }

    this.validateWeekDays(data);

    await this.agendaRulesRepository.upsert({
      agenda_id,
      duration,
      timezone,
      week_day_rules: week_day_rules as WeekDayRule[],
      max_days_antecedence,
      min_hours_antecedence,
      interval,
    });
  }

  validateWeekDays(data: UpsertAgendaRulesDto) {
    const { week_day_rules, duration } = data;

    week_day_rules
      .filter((e) => e.is_available)
      .forEach(
        ({
          first_period_end,
          first_period_start,
          has_second_period,
          second_period_end,
          second_period_start,
        }) => {
          const [fps_hh, fps_mm] = (first_period_start as string).split(
            periodBreakChar,
          );

          let start_first_period_datetime = getZoneNowDatetime()
            .startOf('day')
            .plus({
              hours: Number(fps_hh),
              minutes: Number(fps_mm),
            });

          const original_start_first_period_datetime = DateTime.fromJSDate(
            start_first_period_datetime.toJSDate(),
          );

          if (!start_first_period_datetime.isValid) {
            throw new InvalidCreationData();
          }

          start_first_period_datetime = start_first_period_datetime.plus({
            minutes: duration,
          });

          const [fpe_hh, fpe_mm] = (first_period_end as string).split(
            periodBreakChar,
          );

          const end_first_period_datetime = getZoneNowDatetime()
            .startOf('day')
            .plus({
              hours: Number(fpe_hh),
              minutes: Number(fpe_mm),
            });

          const original_end_first_period_datetime = DateTime.fromJSDate(
            end_first_period_datetime.toJSDate(),
          );

          if (!end_first_period_datetime.isValid) {
            throw new InvalidCreationData();
          }

          if (
            original_end_first_period_datetime <
            original_start_first_period_datetime
          ) {
            throw new InvalidOrdenation();
          }

          if (end_first_period_datetime < start_first_period_datetime) {
            throw new InvalidDuration();
          }

          if (has_second_period) {
            const [sps_hh, sps_mm] = (second_period_start as string).split(
              periodBreakChar,
            );

            let start_second_period_datetime = getZoneNowDatetime()
              .startOf('day')
              .plus({
                hours: Number(sps_hh),
                minutes: Number(sps_mm),
              });

            const original_start_second_period_datetime = DateTime.fromJSDate(
              start_second_period_datetime.toJSDate(),
            );

            if (!start_second_period_datetime.isValid) {
              throw new InvalidCreationData();
            }

            start_second_period_datetime = start_second_period_datetime.plus({
              minutes: duration,
            });

            const [spe_hh, spe_mm] = (second_period_end as string).split(
              periodBreakChar,
            );

            const end_second_period_datetime = getZoneNowDatetime()
              .startOf('day')
              .plus({
                hours: Number(spe_hh),
                minutes: Number(spe_mm),
              });

            const original_end_second_period_datetime = DateTime.fromJSDate(
              end_second_period_datetime.toJSDate(),
            );

            if (!end_second_period_datetime.isValid) {
              throw new InvalidCreationData();
            }

            if (
              !(
                original_start_first_period_datetime <
                  original_end_first_period_datetime &&
                original_end_first_period_datetime <
                  original_start_second_period_datetime &&
                original_start_second_period_datetime <
                  original_end_second_period_datetime
              )
            ) {
              throw new InvalidOrdenation();
            }

            if (end_second_period_datetime < start_second_period_datetime) {
              throw new InvalidDuration();
            }
          }
        },
      );
  }
}
