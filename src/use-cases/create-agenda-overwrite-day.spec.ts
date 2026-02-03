import { Test, TestingModule } from '@nestjs/testing';
import { AGENDA_REPOSITORY_TOKEN } from '@/repositories/interfaces/agenda.interface';
import { DateTime } from 'luxon';
import { EntityAlreadyExists } from './errors/EntityAlreadyExists';
import { DefaultDateTimeFormat } from '@/utils/date';
import { InMemoryAgendaRepository } from '@/repositories/in-memory/agenda.repository';
import {
  createDb,
  DB_ID_TOKEN,
  getDb,
  removeDb,
} from '@/repositories/in-memory/db/InMemoryDB';
import { CreateAgendaOverwriteDayUseCase } from './create-agenda-overwrite-day';
import { AGENDA_OVERWRITE_DAYS_REPOSITORY_TOKEN } from '@/repositories/interfaces/agenda-overwrite-days.interface';
import { InMemoryAgendaOverwriteDaysRepository } from '@/repositories/in-memory/agenda-overwrite-days.repository';
import { AGENDA_RULES_REPOSITORY_TOKEN } from '@/repositories/interfaces/agenda-rules.interface';
import { InMemoryAgendaRulesRepository } from '@/repositories/in-memory/agenda-rules.repository';
import { createUser } from '@/utils/tests/users';
import { InvalidCreationData } from './errors/InvalidCreationData';

let useCase: CreateAgendaOverwriteDayUseCase;
let imdb_id: string;

describe('CreateAgendaOverwriteDayUseCase', () => {
  beforeEach(async () => {
    imdb_id = createDb();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateAgendaOverwriteDayUseCase,
        {
          provide: AGENDA_OVERWRITE_DAYS_REPOSITORY_TOKEN,
          useClass: InMemoryAgendaOverwriteDaysRepository,
        },
        {
          provide: AGENDA_RULES_REPOSITORY_TOKEN,
          useClass: InMemoryAgendaRulesRepository,
        },
        {
          provide: AGENDA_REPOSITORY_TOKEN,
          useClass: InMemoryAgendaRepository,
        },
        { provide: DB_ID_TOKEN, useValue: imdb_id },
      ],
    }).compile();

    useCase = module.get<CreateAgendaOverwriteDayUseCase>(
      CreateAgendaOverwriteDayUseCase,
    );
  });

  afterEach(() => {
    removeDb(imdb_id);
  });

  it('expect to throw InvalidCreationData on new overwrite created on past day', async () => {
    const { creation_obj, user_entity } = createUser();

    getDb(imdb_id).users.push(user_entity);

    getDb(imdb_id).agendas.push({
      id: 'agenda-id',
      user_id: user_entity.id,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    getDb(imdb_id).agendaRules.push({
      id: 'agenda-rule-id',
      agenda_id: 'agenda-id',
      duration: 30,
      interval: 15,
      max_days_antecedence: 30,
      min_hours_antecedence: 1,
      timezone: 'America/Sao_Paulo',
      week_day_rules: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    getDb(imdb_id).agendaOverwriteDays.push({
      id: 'agenda-schedule-id',
      agenda_rule_id: 'agenda-rule-id',
      day: '2023-10-01',
      has_second_period: false,
      is_available: false,
      first_period_end: undefined,
      first_period_start: undefined,
      second_period_end: undefined,
      second_period_start: undefined,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const promise = useCase.execute(
      {
        agenda_id: 'agenda-id',
        overwrite_days: [
          {
            day: '2023-10-01',
            has_second_period: false,
            is_available: false,
            first_period_end: undefined,
            first_period_start: undefined,
            second_period_end: undefined,
            second_period_start: undefined,
          },
        ],
      },
      user_entity.id,
    );

    await expect(promise).rejects.toBeInstanceOf(InvalidCreationData);
  });

  it('expect to throw EntityAlreadyExists on new overwrite with conflict day on db', async () => {
    const { creation_obj, user_entity } = createUser();

    getDb(imdb_id).users.push(user_entity);

    getDb(imdb_id).agendas.push({
      id: 'agenda-id',
      user_id: user_entity.id,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    getDb(imdb_id).agendaRules.push({
      id: 'agenda-rule-id',
      agenda_id: 'agenda-id',
      duration: 30,
      interval: 15,
      max_days_antecedence: 30,
      min_hours_antecedence: 1,
      timezone: 'America/Sao_Paulo',
      week_day_rules: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    getDb(imdb_id).agendaOverwriteDays.push({
      id: 'agenda-schedule-id',
      agenda_rule_id: 'agenda-rule-id',
      day: '2999-01-01',
      has_second_period: false,
      is_available: false,
      first_period_end: undefined,
      first_period_start: undefined,
      second_period_end: undefined,
      second_period_start: undefined,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const promise = useCase.execute(
      {
        agenda_id: 'agenda-id',
        overwrite_days: [
          {
            day: '2999-01-01',
            has_second_period: false,
            is_available: false,
            first_period_end: undefined,
            first_period_start: undefined,
            second_period_end: undefined,
            second_period_start: undefined,
          },
        ],
      },
      user_entity.id,
    );

    await expect(promise).rejects.toBeInstanceOf(EntityAlreadyExists);
  });
});
