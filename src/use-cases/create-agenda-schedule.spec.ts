import { Test, TestingModule } from '@nestjs/testing';
import { CreateAgendaScheduleUseCase } from './create-agenda-schedule';
import { AGENDA_SCHEDULES_REPOSITORY_TOKEN } from '@/repositories/interfaces/agenda-schedules.interface';
import { AGENDA_REPOSITORY_TOKEN } from '@/repositories/interfaces/agenda.interface';
import { InMemoryAgendaSchedulesRepository } from '@/repositories/in-memory/agenda-schedules.repository';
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

let useCase: CreateAgendaScheduleUseCase;
let imdb_id: string;

describe('CreateAgendaScheduleUseCase', () => {
  beforeEach(async () => {
    imdb_id = createDb();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateAgendaScheduleUseCase,
        {
          provide: AGENDA_SCHEDULES_REPOSITORY_TOKEN,
          useClass: InMemoryAgendaSchedulesRepository,
        },
        {
          provide: AGENDA_REPOSITORY_TOKEN,
          useClass: InMemoryAgendaRepository,
        },
        { provide: DB_ID_TOKEN, useValue: imdb_id },
      ],
    }).compile();

    useCase = module.get<CreateAgendaScheduleUseCase>(
      CreateAgendaScheduleUseCase,
    );
  });

  afterEach(() => {
    removeDb(imdb_id);
  });

  it('expect case to throw EntityAlreadyExists on conflict schedule to user', async () => {
    getDb(imdb_id).agendas.push({
      id: 'agenda-id',
      user_id: 'user-id',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    getDb(imdb_id).agendaSchedules.push({
      id: 'agenda-schedule-id',
      agenda_id: 'agenda-id',
      contact_name: 'User',
      contact_phone_number: '47999999999',
      start_time: DateTime.fromFormat('2023-10-01 10:00', DefaultDateTimeFormat)
        .setZone('UTC', {
          keepLocalTime: true,
        })
        .toJSDate(),
      end_time: DateTime.fromFormat('2023-10-01 11:00', DefaultDateTimeFormat)
        .setZone('UTC', {
          keepLocalTime: true,
        })
        .toJSDate(),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const promise = useCase.execute(
      {
        agenda_id: 'agenda-id',
        contact_name: 'User',
        contact_phone_number: '47999999999',
        start_time: DateTime.fromFormat(
          '2023-10-01 10:00',
          DefaultDateTimeFormat,
        ).setZone('UTC', {
          keepLocalTime: true,
        }),
        end_time: DateTime.fromFormat(
          '2023-10-01 11:00',
          DefaultDateTimeFormat,
        ).setZone('UTC', {
          keepLocalTime: true,
        }),
      },
      'user-id',
    );

    await expect(promise).rejects.toBeInstanceOf(EntityAlreadyExists);
  });
});
