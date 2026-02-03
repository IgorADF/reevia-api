import { InMemoryUserRepository } from '@/repositories/in-memory/users.repository';
import { createUser } from '@/utils/tests/users';
import { UserForgotPasswordUseCase } from './user-forgot-password';
import { TestEmailService } from '@/email/test-email.service';
import { Test, TestingModule } from '@nestjs/testing';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule } from '@nestjs/config';
import { EntityNotFound } from './errors/EntityNotFound';
import {
  createDb,
  DB_ID_TOKEN,
  getDb,
  removeDb,
} from '@/repositories/in-memory/db/InMemoryDB';
import { USERS_REPOSITORY_TOKEN } from '@/repositories/interfaces/users.interface';
import { EMAIL_TOKEN } from '@/email/email.interface';

let imdb_id: string;
let useCase: UserForgotPasswordUseCase;
// let rep: InMemoryUserRepository;

let userEmail: string;

describe('ValidateUserRole', () => {
  beforeEach(async () => {
    imdb_id = createDb();

    const module: TestingModule = await Test.createTestingModule({
      imports: [JwtModule, ConfigModule.forRoot({ isGlobal: true })],
      providers: [
        UserForgotPasswordUseCase,
        { provide: USERS_REPOSITORY_TOKEN, useClass: InMemoryUserRepository },
        { provide: EMAIL_TOKEN, useClass: TestEmailService },
        { provide: DB_ID_TOKEN, useValue: imdb_id },
      ],
    }).compile();

    useCase = module.get<UserForgotPasswordUseCase>(UserForgotPasswordUseCase);
    // rep = module.get<InMemoryUserRepository>(USERS_REPOSITORY_TOKEN);

    const newUser = createUser();
    getDb(imdb_id).users.push(newUser.user_entity);
    userEmail = newUser.user_entity.email;
  });

  afterEach(() => {
    removeDb(imdb_id);
  });

  it('should throw EntityNotFound error', async () => {
    const promise = useCase.execute('randomEmail');
    await expect(promise).rejects.toBeInstanceOf(EntityNotFound);
  });

  it('should resolve', async () => {
    const promise = useCase.execute(userEmail);
    await expect(promise).resolves.toBeFalsy();
  });
});
