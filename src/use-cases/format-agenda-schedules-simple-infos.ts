import { Injectable } from '@nestjs/common';
import { DateTime } from 'luxon';
import { AgendaSchedulesAttributes } from '@/database/models/agenda-schedules';
import { DefaultDateTimeFormat } from '@/utils/date';

@Injectable()
export class FormatAgendaSchedulesSimpleInfos {
  constructor() {}

  static execute(agenda_schedules: AgendaSchedulesAttributes[]) {
    return agenda_schedules.map((schedule) => {
      return {
        start: DateTime.fromJSDate(schedule.start_time).toFormat(
          DefaultDateTimeFormat,
        ),
        end: DateTime.fromJSDate(schedule.end_time).toFormat(
          DefaultDateTimeFormat,
        ),
      };
    });
  }
}
