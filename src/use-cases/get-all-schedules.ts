import { Inject, Injectable } from '@nestjs/common';
import { DateTime } from 'luxon';
import {
  AGENDA_SCHEDULES_REPOSITORY_TOKEN,
  AgendaSchedulesRepositoryInterface,
} from '@/repositories/interfaces/agenda-schedules.interface';
import { InvalidQueryParam } from './errors/InvalidQueryParam';
import { DefaultDateOnlyFormat } from '@/utils/date';
import {
  AGENDA_REPOSITORY_TOKEN,
  AgendaRepositoryInterface,
} from '@/repositories/interfaces/agenda.interface';
import { EntityNotFound } from './errors/EntityNotFound';

@Injectable()
export class GetAllSchedulesUseCase {
  constructor(
    @Inject(AGENDA_SCHEDULES_REPOSITORY_TOKEN)
    private agendaSchedulesRepository: AgendaSchedulesRepositoryInterface,
    @Inject(AGENDA_REPOSITORY_TOKEN)
    private agendaRepository: AgendaRepositoryInterface,
  ) {}

  async execute(
    agenda_id: string,
    user_id: string,
    start_day: string,
    end_day: string,
  ) {
    const agenda = await this.agendaRepository.getWithUser(
      { id: agenda_id },
      { id: user_id },
    );

    if (!agenda) {
      throw new EntityNotFound();
    }

    const { datetime_end_day, datetime_start_day } =
      this.validateStartAndEndDate(start_day, end_day);

    const agendaSchedules =
      await this.agendaSchedulesRepository.getAllFromStartAndEndTime(
        agenda_id,
        datetime_start_day.toJSDate(),
        datetime_end_day.toJSDate(),
      );

    const agendaSchedulesFormatted = agendaSchedules.map((schedule) => {
      return {
        id: schedule.id,
        contact_name: schedule.contact_name,
        contact_phone_number: schedule.contact_phone_number,
        start: DateTime.fromJSDate(schedule.start_time).toISO(),
        end: DateTime.fromJSDate(schedule.end_time).toISO(),
      };
    });

    return agendaSchedulesFormatted;
  }

  validateStartAndEndDate(start_day: string, end_day: string) {
    const datetime_start_day = DateTime.fromFormat(
      start_day,
      DefaultDateOnlyFormat,
    ).startOf('day');

    if (!datetime_start_day.isValid) {
      throw new InvalidQueryParam();
    }

    const datetime_end_day = DateTime.fromFormat(
      end_day,
      DefaultDateOnlyFormat,
    ).endOf('day');

    if (!datetime_end_day.isValid) {
      throw new InvalidQueryParam();
    }

    return { datetime_start_day, datetime_end_day };
  }
}
