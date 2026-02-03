import { Inject, Injectable } from '@nestjs/common';
import {
  AGENDA_SCHEDULES_REPOSITORY_TOKEN,
  AgendaSchedulesRepositoryInterface,
} from '@/repositories/interfaces/agenda-schedules.interface';
import { EntityNotFound } from './errors/EntityNotFound';
import {
  AGENDA_REPOSITORY_TOKEN,
  AgendaRepositoryInterface,
} from '@/repositories/interfaces/agenda.interface';
import { InvalidDataUpdate } from './errors/InvalidDataUpdate';

@Injectable()
export class RemoveAgendaScheduleUseCase {
  constructor(
    @Inject(AGENDA_SCHEDULES_REPOSITORY_TOKEN)
    private agendaSchedulesRepository: AgendaSchedulesRepositoryInterface,
    @Inject(AGENDA_REPOSITORY_TOKEN)
    private agendaRepository: AgendaRepositoryInterface,
  ) {}

  async execute(agenda_schedule_id: string, user_id: string) {
    const agenda_schedule = await this.agendaSchedulesRepository.get({
      id: agenda_schedule_id,
    });

    if (!agenda_schedule) {
      throw new EntityNotFound();
    }

    const agenda = await this.agendaRepository.getWithUser({
      id: agenda_schedule.agenda_id,
    });

    if (!agenda) {
      throw new EntityNotFound();
    }

    if (agenda.user_id !== user_id) {
      throw new InvalidDataUpdate();
    }

    await this.agendaSchedulesRepository.remove(agenda_schedule_id);
  }
}
