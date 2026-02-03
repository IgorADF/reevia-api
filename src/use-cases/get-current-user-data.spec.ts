import { InMemoryUserRepository } from '@/repositories/in-memory/users.repository';
import { GetCurrentUserDataUseCase } from './get-current-user-data';
import { EntityNotFound } from './errors/EntityNotFound';
import { createUser } from '@/utils/tests/users';
import { randomUUID } from 'node:crypto';
import {
  createDb,
  getDb,
  removeDb,
} from '@/repositories/in-memory/db/InMemoryDB';

let rep: InMemoryUserRepository;
let useCase: GetCurrentUserDataUseCase;
let imdb_id: string;

describe('GetCurrentUserDataUseCase', () => {
  beforeEach(() => {
    imdb_id = createDb();
    rep = new InMemoryUserRepository(imdb_id);
    useCase = new GetCurrentUserDataUseCase(rep);
  });

  afterEach(() => {
    removeDb(imdb_id);
  });

  it('should authenticate a user', async () => {
    const newUser = createUser().user_entity;

    getDb(imdb_id).users.push(newUser);

    const user = await useCase.execute(newUser.id);
    expect(user.id).toBe(newUser.id);
  });

  it('should not foud a user user', async () => {
    const user_id = randomUUID();
    const promise = useCase.execute(user_id);
    await expect(promise).rejects.toBeInstanceOf(EntityNotFound);
  });
});
