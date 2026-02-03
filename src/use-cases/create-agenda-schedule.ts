import { Inject, Injectable } from '@nestjs/common';
import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';
import { DateTime, Interval } from 'luxon';
import {
  AGENDA_SCHEDULES_REPOSITORY_TOKEN,
  AgendaSchedulesRepositoryInterface,
} from '@/repositories/interfaces/agenda-schedules.interface';
import { EntityNotFound } from './errors/EntityNotFound';
import { DefaultDateTimeFormat } from '@/utils/date';
import {
  AGENDA_REPOSITORY_TOKEN,
  AgendaRepositoryInterface,
} from '@/repositories/interfaces/agenda.interface';
import { EntityAlreadyExists } from './errors/EntityAlreadyExists';

export const CreateAgendaScheduleSchema = z
  .object({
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
    end_time: z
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
  })
  .refine((e) => {
    return e.start_time.toMillis() < e.end_time.toMillis();
  })
  .refine((e) => {
    return (
      e.start_time.startOf('day').toMillis() ===
      e.end_time.startOf('day').toMillis()
    );
  });

export class CreateAgendaScheduleDto extends createZodDto(
  CreateAgendaScheduleSchema,
) {}

@Injectable()
export class CreateAgendaScheduleUseCase {
  constructor(
    @Inject(AGENDA_SCHEDULES_REPOSITORY_TOKEN)
    private agendaSchedulesRepository: AgendaSchedulesRepositoryInterface,
    @Inject(AGENDA_REPOSITORY_TOKEN)
    private agendaRepository: AgendaRepositoryInterface,
  ) {}

  async execute(
    {
      start_time,
      end_time,
      contact_name,
      contact_phone_number,
      agenda_id,
    }: CreateAgendaScheduleDto,
    user_id: string,
  ) {
    const agenda = await this.agendaRepository.getByUser(user_id, false);
    if (!agenda) {
      throw new EntityNotFound();
    }

    if (agenda.id !== agenda_id) {
      throw new EntityNotFound();
    }

    await this.validateContactPhoneOnSameSchedule(
      agenda.id,
      contact_phone_number,
      start_time,
      end_time,
    );

    await this.agendaSchedulesRepository.create({
      start_time: start_time.toJSDate(),
      end_time: end_time.toJSDate(),
      contact_name,
      contact_phone_number,
      agenda_id: agenda.id,
    });
  }

  private async validateContactPhoneOnSameSchedule(
    agenda_id: string,
    contact_phone_number: string,
    start_time: DateTime,
    end_time: DateTime,
  ) {
    const schedulesToPhoneNumber =
      await this.agendaSchedulesRepository.getAllFromStartAndEndTime(
        agenda_id,
        start_time.toJSDate(),
        end_time.toJSDate(),
        contact_phone_number,
      );

    if (schedulesToPhoneNumber.length == 0) return;

    const alreadyHasSchedule = schedulesToPhoneNumber.find(
      ({ end_time: schedule_end_time, start_time: schedule_start_time }) => {
        const existing = Interval.fromDateTimes(
          schedule_start_time,
          schedule_end_time,
        );

        const attempt = Interval.fromDateTimes(start_time, end_time);

        const overlap = existing.intersection(attempt);
        return overlap;
      },
    );

    if (alreadyHasSchedule) {
      throw new EntityAlreadyExists();
    }
  }
}
