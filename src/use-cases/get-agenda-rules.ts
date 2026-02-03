import { Inject, Injectable } from '@nestjs/common';
import {
  AGENDA_RULES_REPOSITORY_TOKEN,
  AgendaRulesRepositoryInterface,
} from '@/repositories/interfaces/agenda-rules.interface';
import { AgendaRulesAttributes } from '@/database/models/agenda-rules';
import {
  AGENDA_REPOSITORY_TOKEN,
  AgendaRepositoryInterface,
} from '@/repositories/interfaces/agenda.interface';
import { EDayOfWeeks } from '@/enums/EDayOfWeeks';

@Injectable()
export class GetAgendaRulesUseCase {
  constructor(
    @Inject(AGENDA_REPOSITORY_TOKEN)
    private agendaRepository: AgendaRepositoryInterface,
    @Inject(AGENDA_RULES_REPOSITORY_TOKEN)
    private agendaRulesRepository: AgendaRulesRepositoryInterface,
  ) {}

  async execute(user_id: string) {
    const agenda = await this.agendaRepository.getByUser(user_id, false);
    if (!agenda) {
      return null;
    }

    const agendaRules = await this.agendaRulesRepository.getOne({
      agenda_id: agenda.id,
    });

    return agendaRules
      ? this.formatDataToReturn(agendaRules)
      : { agenda_id: agenda.id, agenda_rules: null };
  }

  formatDataToReturn(agendaRules: AgendaRulesAttributes) {
    return {
      agenda_id: agendaRules.agenda_id,
      agenda_rules: {
        duration: agendaRules.duration,
        timezone: agendaRules.timezone,
        max_days_antecedence: agendaRules.max_days_antecedence,
        min_hours_antecedence: agendaRules.min_hours_antecedence,
        interval: agendaRules.interval,

        sunday: agendaRules.week_day_rules.find(
          (e) => e.day_of_week === EDayOfWeeks.sunday,
        ),
        monday: agendaRules.week_day_rules.find(
          (e) => e.day_of_week === EDayOfWeeks.monday,
        ),
        tuesday: agendaRules.week_day_rules.find(
          (e) => e.day_of_week === EDayOfWeeks.tuesday,
        ),
        wednesday: agendaRules.week_day_rules.find(
          (e) => e.day_of_week === EDayOfWeeks.wednesday,
        ),
        thursday: agendaRules.week_day_rules.find(
          (e) => e.day_of_week === EDayOfWeeks.thursday,
        ),
        friday: agendaRules.week_day_rules.find(
          (e) => e.day_of_week === EDayOfWeeks.friday,
        ),
        saturday: agendaRules.week_day_rules.find(
          (e) => e.day_of_week === EDayOfWeeks.saturday,
        ),
      },
    };
  }
}
