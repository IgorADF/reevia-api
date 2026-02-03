import { Test, TestingModule } from '@nestjs/testing';
import {
  createDb,
  DB_ID_TOKEN,
  removeDb,
} from '@/repositories/in-memory/db/InMemoryDB';
import { CreateNotificationUseCase } from './create-notification';
import { NOTIFICATIONS_REPOSITORY_TOKEN } from '@/repositories/interfaces/notifications.interface';
import { InMemoryNotificationsRepository } from '@/repositories/in-memory/notifications.repository';
import { ENotificationTypes } from '@/enums/ENotificationTypes';

let useCase: CreateNotificationUseCase;
let imdb_id: string;

describe('CreateNotificationUseCase', () => {
  beforeEach(async () => {
    imdb_id = createDb();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateNotificationUseCase,
        {
          provide: NOTIFICATIONS_REPOSITORY_TOKEN,
          useClass: InMemoryNotificationsRepository,
        },
        { provide: DB_ID_TOKEN, useValue: imdb_id },
      ],
    }).compile();

    useCase = module.get<CreateNotificationUseCase>(CreateNotificationUseCase);
  });

  afterEach(() => {
    removeDb(imdb_id);
  });

  it('expect to create sup', async () => {
    const res = await useCase.execute({
      action_by_system_user: false,
      type: ENotificationTypes.CREATE_SCHEDULE,
      user_id: 'user',
      agenda_schedule_id: 'schedule',
      info_data: undefined,
    });

    expect(res.success).toBe(true);
  });
});
