import { Injectable } from '@nestjs/common';
import { DateTime, Interval } from 'luxon';
import { InvalidCreationData } from './errors/InvalidCreationData';
import { DayRule } from '@/@types/DayRule';
import { AgendaSchedulesAttributes } from '@/database/models/agenda-schedules';
import { AgendaOverwriteDaysAttributes } from '@/database/models/agenda-overwrite-days';
import { DefaultDateTimeFormat, getZoneNowDatetime } from '@/utils/date';
import { periodBreakChar } from './validate-agenda-period';

type Config = { duration: number; interval: number | null };

@Injectable()
export class FormatPeriodBatchUseCase {
  constructor() {}

  static execute({
    is_available,
    first_period_start,
    first_period_end,
    has_second_period,
    second_period_start,
    second_period_end,
    duration,
    interval,
    timezone,
    current_date,
    min_hours_antecedence,
    schedules,
  }: {
    is_available: boolean;
    first_period_start: string;
    first_period_end: string;
    has_second_period: boolean;
    second_period_start?: string;
    second_period_end?: string;
    duration: number;
    interval: number | null;
    timezone: string;
    current_date: DateTime;
    min_hours_antecedence: number;
    schedules: AgendaSchedulesAttributes[];
  }) {
    if (!is_available) return { batches: [] };

    let { batches } = this.executeSingleBatch({
      period_start: first_period_start,
      period_end: first_period_end,
      duration,
      interval,
      timezone,
      current_date,
      min_hours_antecedence,
      schedules,
    });

    if (has_second_period && second_period_start && second_period_end) {
      const { batches: _batches } = this.executeSingleBatch({
        period_start: second_period_start,
        period_end: second_period_end,
        duration,
        interval,
        timezone,
        current_date,
        schedules,
        min_hours_antecedence,
      });

      batches = [...batches, ..._batches];
    }

    return { batches };
  }

  static executeSingleBatch({
    period_start,
    period_end,
    duration,
    interval,
    timezone,
    current_date,
    min_hours_antecedence,
    schedules,
  }: {
    period_start: string;
    period_end: string;
    duration: number;
    interval: number | null;
    timezone: string;
    current_date: DateTime;
    min_hours_antecedence: number;
    schedules: AgendaSchedulesAttributes[];
  }) {
    const [period_start_hours, period_start_minutes] =
      period_start.split(periodBreakChar);

    let current_datetime = current_date.startOf('day').plus({
      hours: Number(period_start_hours),
      minutes: Number(period_start_minutes),
    });
    // .setZone(timezone);

    if (!current_datetime.isValid) {
      throw new InvalidCreationData();
    }

    const [period_end_hours, period_end_minutes] =
      period_end.split(periodBreakChar);

    const period_end_datetime = current_date.startOf('day').plus({
      hours: Number(period_end_hours),
      minutes: Number(period_end_minutes),
    });
    // .setZone(timezone);

    if (!period_end_datetime.isValid) {
      throw new InvalidCreationData();
    }

    const batches: Array<{
      start_time: string;
      end_time: string;
    }> = [];

    let limit = 99;

    const min_hours_to_antecede_datetime = getZoneNowDatetime(timezone)
      .setZone('UTC', { keepLocalTime: true })
      .plus({
        hours: min_hours_antecedence ?? 0,
      });

    while (true) {
      const start_batche_datetime = DateTime.fromJSDate(
        current_datetime.toJSDate(),
      );
      // .setZone(timezone);

      if (!start_batche_datetime.isValid) {
        throw new InvalidCreationData();
      }

      current_datetime = current_datetime.plus({ minutes: duration });

      if (current_datetime > period_end_datetime) {
        break;
      } else {
        if (start_batche_datetime < min_hours_to_antecede_datetime) {
          if (interval) {
            current_datetime = current_datetime.plus({ minutes: interval });
          }

          limit -= 1;

          continue;
        }

        const alreadyHasSchedule = schedules.find(
          ({ end_time, start_time }) => {
            const existing = Interval.fromDateTimes(
              DateTime.fromJSDate(start_time),
              DateTime.fromJSDate(end_time),
            );

            const attempt = Interval.fromDateTimes(
              DateTime.fromJSDate(
                start_batche_datetime
                  .setZone('UTC', { keepLocalTime: true })
                  .toJSDate(),
              ),
              DateTime.fromJSDate(
                current_datetime
                  .setZone('UTC', { keepLocalTime: true })
                  .toJSDate(),
              ),
            );

            const overlap = existing.intersection(attempt);
            return overlap;
          },
        );

        if (!alreadyHasSchedule) {
          batches.push({
            start_time: start_batche_datetime.toFormat(DefaultDateTimeFormat),
            end_time: current_datetime.toFormat(DefaultDateTimeFormat),
          });
        }
      }

      if (limit <= 0) {
        break;
      }

      if (interval) {
        current_datetime = current_datetime.plus({ minutes: interval });
      }

      limit -= 1;
    }

    return { batches };
  }

  static getFinalRules(
    default_rules: DayRule,
    default_config_rules: Config,
    overwrite_rules?: AgendaOverwriteDaysAttributes | null,
    overwrite_config_rules?: Config,
  ): { rules: DayRule; config: Config } {
    let rules: DayRule = default_rules;

    if (overwrite_rules) {
      if (!overwrite_rules.is_available) {
        rules = {
          is_available: false,
          first_period_start: undefined,
          first_period_end: undefined,
          has_second_period: false,
          second_period_start: undefined,
          second_period_end: undefined,
        };
      } else if (!overwrite_rules.has_second_period) {
        rules = {
          is_available: true,
          first_period_start: overwrite_rules.first_period_start as string,
          first_period_end: overwrite_rules.first_period_end as string,
          has_second_period: false,
          second_period_start: undefined,
          second_period_end: undefined,
        };
      } else {
        rules = {
          is_available: true,
          first_period_start: overwrite_rules.first_period_start as string,
          first_period_end: overwrite_rules.first_period_end as string,
          has_second_period: true,
          second_period_start: overwrite_rules.second_period_start as string,
          second_period_end: overwrite_rules.second_period_end as string,
        };
      }
    }

    /* For now will always retun default_config_rules */
    /* In future overwrite can have duration and interval */
    const config = overwrite_config_rules
      ? overwrite_config_rules
      : default_config_rules;

    return { rules, config };
  }
}
