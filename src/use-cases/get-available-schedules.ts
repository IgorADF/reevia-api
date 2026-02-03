import { Inject, Injectable } from '@nestjs/common';
import {
  AGENDA_RULES_REPOSITORY_TOKEN,
  AgendaRulesRepositoryInterface,
} from '@/repositories/interfaces/agenda-rules.interface';
import { EntityNotFound } from './errors/EntityNotFound';
import { WeekDayRule } from '@/database/models/agenda-rules';
import { DateTime } from 'luxon';
import { FormatPeriodBatchUseCase } from './format-period-batch';
import {
  AGENDA_SCHEDULES_REPOSITORY_TOKEN,
  AgendaSchedulesRepositoryInterface,
} from '@/repositories/interfaces/agenda-schedules.interface';
import {
  AGENDA_OVERWRITE_DAYS_REPOSITORY_TOKEN,
  AgendaOverwriteDaysRepositoryInterface,
} from '@/repositories/interfaces/agenda-overwrite-days.interface';
import { InvalidQueryParam } from './errors/InvalidQueryParam';
import { getZoneNowDatetime, DefaultDateOnlyFormat } from '@/utils/date';
import { InvalidCreationData } from './errors/InvalidCreationData';
import {
  AGENDA_REPOSITORY_TOKEN,
  AgendaRepositoryInterface,
} from '@/repositories/interfaces/agenda.interface';

const week_days_limit = 7;

@Injectable()
export class GetAvailableSchedulesUseCase {
  constructor(
    @Inject(AGENDA_SCHEDULES_REPOSITORY_TOKEN)
    private agendaSchedulesRepository: AgendaSchedulesRepositoryInterface,
    @Inject(AGENDA_RULES_REPOSITORY_TOKEN)
    private agendaRulesRepository: AgendaRulesRepositoryInterface,
    @Inject(AGENDA_OVERWRITE_DAYS_REPOSITORY_TOKEN)
    private agendaOverwriteDaysRepository: AgendaOverwriteDaysRepositoryInterface,
    @Inject(AGENDA_REPOSITORY_TOKEN)
    private agendaRepository: AgendaRepositoryInterface,
  ) {}

  async execute(agenda_id: string, base_day_to_filter?: string) {
    const agenda = await this.agendaRepository.getWithUser({ id: agenda_id });
    if (!agenda || !agenda.user) {
      throw new EntityNotFound();
    }

    const agenda_rules = await this.agendaRulesRepository.getOne({
      agenda_id: agenda.id,
    });
    if (!agenda_rules) {
      throw new EntityNotFound();
    }

    const { base_day_datetime } = this.validateBaseDayToFilter(
      agenda_rules.timezone,
      base_day_to_filter,
    );

    const start_time = base_day_datetime.toJSDate();
    const end_time = base_day_datetime
      .plus({ days: week_days_limit })
      .endOf('day')
      .toJSDate();

    const overwrites = await this.getOverwrites(
      agenda_rules.id,
      start_time,
      end_time,
    );
    const schedules = await this.getSchedules(agenda.id, start_time, end_time);

    //Tz don't matters to know week day
    let current_week_day = base_day_datetime.toJSDate().getDay();

    const week_batches = [];
    const week_day_rules_obj = this.transformaWeekRulesInObj(
      agenda_rules.week_day_rules,
    );

    for (let index = 0; index < week_days_limit; index++) {
      const rules = week_day_rules_obj[current_week_day];
      if (!rules) {
        throw new InvalidCreationData();
      }

      const current_date = base_day_datetime
        .plus({ days: index })
        .startOf('day');

      const overwrite_rules = overwrites.find((ow) => {
        const ow_date = DateTime.fromFormat(ow.day, DefaultDateOnlyFormat)
          .startOf('day')
          .toMillis();

        return ow_date == current_date.toMillis();
      });

      const { rules: week_day_rules, config: batch_config } =
        FormatPeriodBatchUseCase.getFinalRules(
          rules,
          { duration: agenda_rules.duration, interval: agenda_rules.interval },
          overwrite_rules,
        );

      if (!week_day_rules.is_available) {
        week_batches.push({
          is_available: false,
          day_of_week: current_week_day,
          batches: [],
        });

        if (current_week_day >= week_days_limit - 1) {
          current_week_day = 0;
        } else {
          current_week_day += 1;
        }

        continue;
      }

      const { batches } = FormatPeriodBatchUseCase.execute({
        is_available: week_day_rules.is_available,
        first_period_start: week_day_rules.first_period_start,
        first_period_end: week_day_rules.first_period_end,
        has_second_period: week_day_rules.has_second_period,
        second_period_start: week_day_rules.second_period_start,
        second_period_end: week_day_rules.second_period_end,
        duration: batch_config.duration,
        interval: batch_config.interval,
        current_date,
        min_hours_antecedence: agenda_rules.min_hours_antecedence ?? 0,
        schedules,
        timezone: agenda_rules.timezone,
      });

      week_batches.push({
        is_available: true,
        day_of_week: current_week_day,
        batches,
      });

      if (current_week_day >= week_days_limit - 1) {
        current_week_day = 0;
      } else {
        current_week_day += 1;
      }
    }

    return {
      configs: {
        schedule_user_name: agenda.user.name,
        schedule_time_quantity: agenda_rules.duration,
        schedule_time_type: 'm',
        time_zone_label: agenda_rules.timezone,
        max_days_antecedence: agenda_rules.max_days_antecedence,
      },
      batches: week_batches,
    };
  }

  /**
   * Receive a string, format it to Datetime, set Datetime to start of day and change to UTC without changing time
   * If the string is not informed, utc now time will be used as default
   * @param base_day_to_filter String in format yyyy-LL-dd
   * @returns {DateTime} DateTime obj in UTC and in start of day
   */
  validateBaseDayToFilter(timezone: string, base_day_to_filter?: string) {
    let datetime_base_day_to_filter: DateTime;

    if (base_day_to_filter) {
      datetime_base_day_to_filter = DateTime.fromFormat(
        base_day_to_filter,
        DefaultDateOnlyFormat,
      )
        .startOf('day')
        .setZone('UTC', { keepLocalTime: true });

      if (!datetime_base_day_to_filter.isValid) {
        throw new InvalidQueryParam();
      }
    } else {
      datetime_base_day_to_filter = getZoneNowDatetime(timezone)
        .setZone('UTC', { keepLocalTime: true })
        .startOf('day');
    }

    return { base_day_datetime: datetime_base_day_to_filter };
  }

  /**
   * Return agenda rule's overwrites that will happen in the given start utc time and end utc time.
   * Overwrites stores day in yyyy-LL-dd, so timezone don't affect here.
   * This way, to have a default way to deal with overwrite's day, all interaction with overwrites will be made in UTC.
   * @param agenda_id
   * @param start_utc_time
   * @param end_utc_time
   * @returns
   */
  async getOverwrites(
    agenda_rule_id: string,
    start_utc_time: Date,
    end_utc_time: Date,
  ) {
    const overwrites = await this.agendaOverwriteDaysRepository.getFromPeriod(
      agenda_rule_id,
      start_utc_time,
      end_utc_time,
    );

    return overwrites;
  }

  /**
   * Return schedules that will happen in the given start and end utc time.
   * Agenda schedules start_time and end_time fields stores zones as UTC. The real zone is agenda's timezone.
   * Date (yyyy-LL-dd) and time (HH:mm) in schedules are real, so if changing zone the same number of each yyyy,LL,dd,HH and mm must be keep.
   * @param agenda_id
   * @param start_utc_time
   * @param end_utc_time
   * @returns
   */
  async getSchedules(
    agenda_id: string,
    start_utc_time: Date,
    end_utc_time: Date,
  ) {
    const schedules =
      await this.agendaSchedulesRepository.getAllFromStartAndEndTime(
        agenda_id,
        start_utc_time,
        end_utc_time,
      );

    return schedules;
  }

  /**
   * Transform rules to obj to faster search
   * @param week_day_rules Array of rules
   * @returns {{ [key: number]: WeekDayRule }}
   */
  transformaWeekRulesInObj(week_day_rules: WeekDayRule[]) {
    const week_day_rules_obj: { [key: number]: WeekDayRule } = {};

    week_day_rules.forEach((e) => {
      week_day_rules_obj[e.day_of_week] = { ...e };
    });

    return week_day_rules_obj;
  }
}
