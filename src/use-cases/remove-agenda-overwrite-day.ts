import { Inject, Injectable } from '@nestjs/common';
import {
  AGENDA_OVERWRITE_DAYS_REPOSITORY_TOKEN,
  AgendaOverwriteDaysRepositoryInterface,
} from '@/repositories/interfaces/agenda-overwrite-days.interface';
import {
  AGENDA_RULES_REPOSITORY_TOKEN,
  AgendaRulesRepositoryInterface,
} from '@/repositories/interfaces/agenda-rules.interface';
import { EntityNotFound } from './errors/EntityNotFound';
import { InvalidDataUpdate } from './errors/InvalidDataUpdate';

@Injectable()
export class RemoveAgendaOverwriteDayUseCase {
  constructor(
    @Inject(AGENDA_OVERWRITE_DAYS_REPOSITORY_TOKEN)
    private agendaOverwriteDaysRepository: AgendaOverwriteDaysRepositoryInterface,
    @Inject(AGENDA_RULES_REPOSITORY_TOKEN)
    private agendaRulesRepository: AgendaRulesRepositoryInterface,
  ) {}

  async execute(agenda_overwrite_id: string, user_id: string) {
    const overwrite = await this.agendaOverwriteDaysRepository.getOne({
      id: agenda_overwrite_id,
    });

    if (!overwrite) {
      throw new EntityNotFound();
    }

    const agenda_rule = await this.agendaRulesRepository.getOneWithAgenda(
      {
        id: overwrite.agenda_rule_id,
      },
      ['id'],
    );

    if (!agenda_rule) {
      throw new EntityNotFound();
    }

    if (agenda_rule.agenda.user_id !== user_id) {
      throw new InvalidDataUpdate();
    }

    await this.agendaOverwriteDaysRepository.remove(overwrite.id);
  }
}
