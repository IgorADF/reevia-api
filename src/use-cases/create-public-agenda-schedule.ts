import { Inject, Injectable } from '@nestjs/common';
import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';
import { DateTime } from 'luxon';
import {
  AGENDA_SCHEDULES_REPOSITORY_TOKEN,
  AgendaSchedulesRepositoryInterface,
} from '@/repositories/interfaces/agenda-schedules.interface';
import {
  AGENDA_RULES_REPOSITORY_TOKEN,
  AgendaRulesRepositoryInterface,
} from '@/repositories/interfaces/agenda-rules.interface';
import { EntityNotFound } from './errors/EntityNotFound';
import { InvalidCreationData } from './errors/InvalidCreationData';
import { FormatPeriodBatchUseCase } from './format-period-batch';
import { NoAvailableSchedule } from './errors/agenda-rules/NoAvailableSchedule';
import {
  AGENDA_OVERWRITE_DAYS_REPOSITORY_TOKEN,
  AgendaOverwriteDaysRepositoryInterface,
} from '@/repositories/interfaces/agenda-overwrite-days.interface';
import { getZoneNowDatetime, DefaultDateTimeFormat } from '@/utils/date';
import { CreateNotificationUseCase } from './create-notification';
import { ENotificationTypes } from '@/enums/ENotificationTypes';
import {
  AGENDA_REPOSITORY_TOKEN,
  AgendaRepositoryInterface,
} from '@/repositories/interfaces/agenda.interface';
import { ScheduleInfoData } from '@/database/models/notifications.model';

export const CreatePublicAgendaScheduleSchema = z.object({
  start_time: z
    .string()
    .transform((value) => DateTime.fromFormat(value, DefaultDateTimeFormat))
    .refine((value) => value.isValid)
    .transform((value) => value.setZone('UTC', { keepLocalTime: true }))
    .describe(
      `Receive as ISO string.
      Date/time must be the exactly values the schedule will happen, considering agenda's timezone.
      Tz must be UTC and must not transform/calculated time diif from agenda's timezone.`,
    ),
  contact_name: z.string().nonempty(),
  contact_phone_number: z.string().nonempty(),
  agenda_id: z.string().nonempty(),
});

export class CreatePublicAgendaScheduleDto extends createZodDto(
  CreatePublicAgendaScheduleSchema,
) {}

@Injectable()
export class CreatePublicAgendaScheduleUseCase {
  constructor(
    @Inject(AGENDA_SCHEDULES_REPOSITORY_TOKEN)
    private agendaSchedulesRepository: AgendaSchedulesRepositoryInterface,
    @Inject(AGENDA_RULES_REPOSITORY_TOKEN)
    private agendaRulesRepository: AgendaRulesRepositoryInterface,
    @Inject(AGENDA_OVERWRITE_DAYS_REPOSITORY_TOKEN)
    private agendaOverwriteDaysRepository: AgendaOverwriteDaysRepositoryInterface,
    @Inject(AGENDA_REPOSITORY_TOKEN)
    private agendaRepository: AgendaRepositoryInterface,
    private createNotificationUseCase: CreateNotificationUseCase,
  ) {}

  async execute({
    start_time,
    contact_name,
    contact_phone_number,
    agenda_id,
  }: CreatePublicAgendaScheduleDto) {
    const agenda_rules = await this.agendaRulesRepository.getOne({
      agenda_id,
    });

    if (!agenda_rules) {
      throw new EntityNotFound();
    }

    const agenda = await this.agendaRepository.getWithUser({
      id: agenda_rules.agenda_id,
    });

    if (!agenda) {
      throw new EntityNotFound();
    }

    if (agenda_rules.max_days_antecedence) {
      const max_datetime_to_schedule = getZoneNowDatetime().plus({
        days: agenda_rules.max_days_antecedence,
      });

      if (start_time > max_datetime_to_schedule) {
        throw new InvalidCreationData();
      }
    }

    const current_date = start_time.startOf('day');
    const current_day = current_date.toJSDate().getDay();

    const day_rule = agenda_rules.week_day_rules.find(
      (e) => e.day_of_week == current_day,
    );

    if (!day_rule) {
      throw new InvalidCreationData();
    }

    const overwrite_rules = await this.getOverride(agenda_rules.id, start_time);

    const { rules: week_day_rules, config: schedule_config } =
      FormatPeriodBatchUseCase.getFinalRules(
        day_rule,
        { duration: agenda_rules.duration, interval: agenda_rules.interval },
        overwrite_rules,
      );

    if (!week_day_rules || (week_day_rules && !week_day_rules.is_available)) {
      throw new InvalidCreationData();
    }

    const end_time = start_time.plus({
      minutes: schedule_config.duration,
    });

    const schedules = await this.getSchedules(
      agenda_rules.agenda_id,
      start_time,
      end_time,
    );

    const { batches } = FormatPeriodBatchUseCase.execute({
      is_available: week_day_rules.is_available,
      first_period_start: week_day_rules.first_period_start,
      first_period_end: week_day_rules.first_period_end,
      has_second_period: week_day_rules.has_second_period,
      second_period_start: week_day_rules.second_period_start,
      second_period_end: week_day_rules.second_period_end,
      duration: schedule_config.duration,
      interval: schedule_config.interval,
      current_date: current_date,
      schedules,
      min_hours_antecedence: agenda_rules.min_hours_antecedence ?? 0,
      timezone: agenda_rules.timezone,
    });

    const foundBatchToSchedule = batches.find(
      ({ start_time: s_start_time, end_time: s_end_time }) => {
        const d_start_time = DateTime.fromFormat(
          s_start_time,
          DefaultDateTimeFormat,
        );
        if (!d_start_time.isValid) return false;

        const d_end_time = DateTime.fromFormat(
          s_end_time,
          DefaultDateTimeFormat,
        );
        if (!d_end_time.isValid) return false;

        return (
          d_start_time.toMillis() === start_time.toMillis() &&
          d_end_time.toMillis() === end_time.toMillis()
        );
      },
    );

    if (!foundBatchToSchedule) {
      throw new NoAvailableSchedule();
    }

    const schedule = await this.agendaSchedulesRepository.create({
      start_time: start_time.toJSDate(),
      end_time: end_time.toJSDate(),
      contact_name,
      contact_phone_number,
      agenda_id: agenda_rules.agenda_id,
    });

    const notification_info_data: ScheduleInfoData = {
      start_time: start_time.toJSDate(),
      end_time: end_time.toJSDate(),
      contact_name,
      contact_phone_number,
    };

    await this.createNotificationUseCase.execute({
      type: ENotificationTypes.CREATE_SCHEDULE,
      user_id: agenda.user_id,
      agenda_schedule_id: schedule.id,
      action_by_system_user: false,
      info_data: notification_info_data,
    });
  }

  /**
   * Get overrides for the day
   * Tz and time have no influence in overrides, only date infos
   * @param agenda_rule_id
   * @param start_time
   * @returns
   */
  async getOverride(agenda_rule_id: string, start_time: DateTime) {
    const overwrite = await this.agendaOverwriteDaysRepository.getFromPeriod(
      agenda_rule_id,
      start_time.startOf('day').toJSDate(),
      start_time.endOf('day').toJSDate(),
    );

    return overwrite[0] ? overwrite[0] : null;
  }

  /**
   * Schedules Tz have must be consider in UTC without changing the original time/date
   * @param agenda_id
   * @param start_time
   * @param end_time
   * @returns
   */
  async getSchedules(
    agenda_id: string,
    start_time: DateTime,
    end_time: DateTime,
  ) {
    const schedules =
      await this.agendaSchedulesRepository.getAllFromStartAndEndTime(
        agenda_id,
        start_time.startOf('day').toJSDate(),
        end_time.endOf('day').toJSDate(),
      );

    return schedules;
  }
}
