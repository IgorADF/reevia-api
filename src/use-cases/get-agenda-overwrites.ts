import { Inject, Injectable } from '@nestjs/common';
import {
  AGENDA_RULES_REPOSITORY_TOKEN,
  AgendaRulesRepositoryInterface,
} from '@/repositories/interfaces/agenda-rules.interface';
import {
  AGENDA_REPOSITORY_TOKEN,
  AgendaRepositoryInterface,
} from '@/repositories/interfaces/agenda.interface';
import {
  AGENDA_OVERWRITE_DAYS_REPOSITORY_TOKEN,
  AgendaOverwriteDaysRepositoryInterface,
} from '@/repositories/interfaces/agenda-overwrite-days.interface';
import { EntityNotFound } from './errors/EntityNotFound';
import { AgendaOverwriteDaysAttributes } from '@/database/models/agenda-overwrite-days';
import { InvalidQueryParam } from './errors/InvalidQueryParam';

@Injectable()
export class GetAgendaOverwritesUseCase {
  constructor(
    @Inject(AGENDA_REPOSITORY_TOKEN)
    private agendaRepository: AgendaRepositoryInterface,
    @Inject(AGENDA_RULES_REPOSITORY_TOKEN)
    private agendaRulesRepository: AgendaRulesRepositoryInterface,
    @Inject(AGENDA_OVERWRITE_DAYS_REPOSITORY_TOKEN)
    private agendaOverwriteDaysRepository: AgendaOverwriteDaysRepositoryInterface,
  ) {}

  async execute(agenda_id: string, user_id: string) {
    const agenda = await this.agendaRepository.getByUser(user_id, false);
    if (!agenda) {
      throw new EntityNotFound();
    }

    if (agenda_id != agenda.id) {
      throw new InvalidQueryParam();
    }

    const agenda_rule = await this.agendaRulesRepository.getOne({ agenda_id });
    if (!agenda_rule) {
      throw new EntityNotFound();
    }

    const agenda_overwrites = await this.agendaOverwriteDaysRepository.getAll(
      {
        agenda_rule_id: agenda_rule.id,
      },
      [['day', 'ASC']],
    );

    return this.formatDataToReturn(agenda_overwrites);
  }

  formatDataToReturn(agenda_overwrites: AgendaOverwriteDaysAttributes[]) {
    return agenda_overwrites;
  }
}
