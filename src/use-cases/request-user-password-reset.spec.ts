import { InMemoryUserRepository } from '@/repositories/in-memory/users.repository';
import { createUser } from '@/utils/tests/users';
import { RequestUserPasswordResetUseCase } from './request-user-password-reset';
import { TestEmailService } from '@/email/test-email.service';
import { EntityNotFound } from './errors/EntityNotFound';
import {
  createDb,
  getDb,
  removeDb,
} from '@/repositories/in-memory/db/InMemoryDB';
import { UserAttributes } from '@/database/models/user.model';

let rep: InMemoryUserRepository;
let email: TestEmailService;
let useCase: RequestUserPasswordResetUseCase;
let imdb_id: string;

let user_data: UserAttributes;

describe('RequestUserPasswordResetUseCase', () => {
  beforeEach(async () => {
    imdb_id = createDb();

    rep = new InMemoryUserRepository(imdb_id);
    email = new TestEmailService();

    useCase = new RequestUserPasswordResetUseCase(rep, email);

    const user = createUser();
    user_data = user.user_entity;
    getDb(imdb_id).users.push(user_data);
  });

  afterEach(() => {
    removeDb(imdb_id);
  });

  it('should not find user and throw EntityNotFound error', async () => {
    const promise = useCase.execute('randomuuid');
    await expect(promise).rejects.toBeInstanceOf(EntityNotFound);
  });

  it('should update user password', async () => {
    const promise = useCase.execute(user_data.id);
    await expect(promise).resolves.toBeTruthy();
  });
});
