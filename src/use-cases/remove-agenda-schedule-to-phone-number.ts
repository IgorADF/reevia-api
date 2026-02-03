import { Inject, Injectable } from '@nestjs/common';
import {
  AGENDA_SCHEDULES_REPOSITORY_TOKEN,
  AgendaSchedulesRepositoryInterface,
} from '@/repositories/interfaces/agenda-schedules.interface';
import { EntityNotFound } from './errors/EntityNotFound';
import { DateTime } from 'luxon';
import { DefaultDateOnlyFormat, DefaultDateTimeFormat } from '@/utils/date';
import {
  CONNECTED_PHONES_REPOSITORY_TOKEN,
  ConnectedPhonesRepositoryInterface,
} from '@/repositories/interfaces/connected-phones.interface';
import { FormatAgendaSchedulesSimpleInfos } from './format-agenda-schedules-simple-infos';

@Injectable()
export class RemoveAgendaScheduleToPhoneNumberUseCase {
  constructor(
    @Inject(AGENDA_SCHEDULES_REPOSITORY_TOKEN)
    private agendaSchedulesRepository: AgendaSchedulesRepositoryInterface,
    @Inject(CONNECTED_PHONES_REPOSITORY_TOKEN)
    private connectedPhonesRepository: ConnectedPhonesRepositoryInterface,
  ) {}

  async execute(
    whatsapp_phone_number_id: string,
    contact_phone_number: string,
    day_of_schedule: string,
    hour_of_schedule?: string,
  ) {
    const agenda =
      await this.connectedPhonesRepository.getAgendaFromWhatsappPhoneNumberId(
        whatsapp_phone_number_id,
      );

    if (!agenda) {
      throw new EntityNotFound();
    }

    const { d_start_time, has_schedule_hour } =
      this.validateAndFormatStartAndEndDate(day_of_schedule, hour_of_schedule);

    const schedules = await this.getSchedules({
      agenda_id: agenda.id,
      contact_phone_number,
      start_time: d_start_time,
      has_schedule_hour,
    });

    if (schedules.length === 0) {
      throw new EntityNotFound();
    }

    if (schedules.length > 1) {
      const formatted_agenda_schedules =
        FormatAgendaSchedulesSimpleInfos.execute(schedules);

      return { success: false, schedules: formatted_agenda_schedules };
    }

    const agenda_schedule_id = schedules[0].id;
    await this.agendaSchedulesRepository.remove(agenda_schedule_id);
    return { success: true };
  }

  validateAndFormatStartAndEndDate(
    day_of_schedule: string,
    hour_of_schedule?: string,
  ) {
    hour_of_schedule = hour_of_schedule == '' ? undefined : hour_of_schedule;
    let d_start_time: DateTime;

    if (hour_of_schedule) {
      const valueToValidate =
        day_of_schedule.trim() + ' ' + hour_of_schedule.trim();

      d_start_time = DateTime.fromFormat(
        valueToValidate,
        DefaultDateTimeFormat,
      ).setZone('UTC', { keepLocalTime: true });

      return {
        d_start_time,
        has_schedule_hour: true,
      };
    }

    d_start_time = DateTime.fromFormat(
      day_of_schedule,
      DefaultDateOnlyFormat,
    ).setZone('UTC', { keepLocalTime: true });

    return {
      d_start_time,
      has_schedule_hour: false,
    };
  }

  async getSchedules({
    agenda_id,
    contact_phone_number,
    start_time,
    has_schedule_hour,
  }: {
    agenda_id: string;
    contact_phone_number: string;
    start_time: DateTime;
    has_schedule_hour: boolean;
  }) {
    let min_start_time: Date;
    let max_start_time: Date;

    if (has_schedule_hour) {
      min_start_time = start_time.startOf('day').toJSDate();
      max_start_time = start_time.endOf('day').toJSDate();
    } else {
      min_start_time = start_time.minus({ minutes: 1 }).toJSDate();
      max_start_time = start_time.plus({ minutes: 1 }).toJSDate();
    }

    const agenda_schedules =
      await this.agendaSchedulesRepository.getBetweenStartTimeFromContactNumber(
        agenda_id,
        contact_phone_number,
        min_start_time,
        max_start_time,
      );

    return agenda_schedules;
  }
}
