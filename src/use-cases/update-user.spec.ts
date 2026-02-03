import { createUser } from '@/utils/tests/users';
import { Test, TestingModule } from '@nestjs/testing';
import {
  createDb,
  DB_ID_TOKEN,
  getDb,
  removeDb,
} from '@/repositories/in-memory/db/InMemoryDB';
import { InMemoryUserRepository } from '@/repositories/in-memory/users.repository';
import { USERS_REPOSITORY_TOKEN } from '@/repositories/interfaces/users.interface';
import { UpdateUserUseCase } from './update-user';
import { UserAttributes } from '@/database/models/user.model';

let useCase: UpdateUserUseCase;
let imdb_id: string;

let user_data: UserAttributes;

describe('UpdateUserUseCase', () => {
  beforeEach(async () => {
    imdb_id = createDb();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        { provide: DB_ID_TOKEN, useValue: imdb_id },
        UpdateUserUseCase,
        { provide: USERS_REPOSITORY_TOKEN, useClass: InMemoryUserRepository },
      ],
    }).compile();

    useCase = module.get<UpdateUserUseCase>(UpdateUserUseCase);

    const newUser = createUser();
    user_data = newUser.user_entity;

    getDb(imdb_id).users.push(newUser.user_entity);
  });

  afterEach(() => {
    removeDb(imdb_id);
  });

  it('should update user data', async () => {
    const updated_user_data = await useCase.execute(
      { name: 'New Name' },
      user_data.id,
    );

    expect(updated_user_data?.name).toBe('New Name');
  });
});
