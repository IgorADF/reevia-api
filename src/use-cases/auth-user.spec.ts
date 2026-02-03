import { InMemoryUserRepository } from '@/repositories/in-memory/users.repository';
import { AuthUserUseCase } from './auth-user';
import { InvalidCredential } from './errors/InvalidCredential';
import { createUser } from '@/utils/tests/users';
import { Test, TestingModule } from '@nestjs/testing';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule } from '@nestjs/config';
import {
  createDb,
  DB_ID_TOKEN,
  getDb,
  removeDb,
} from '@/repositories/in-memory/db/InMemoryDB';
import { UserAttributes } from '@/database/models/user.model';
import { USERS_REPOSITORY_TOKEN } from '@/repositories/interfaces/users.interface';

let useCase: AuthUserUseCase;
let imdb_id: string;

let defaultUserData: UserAttributes;
let originalUserPassword: string;

describe('AuthUserUseCase', () => {
  beforeEach(async () => {
    imdb_id = createDb();

    const module: TestingModule = await Test.createTestingModule({
      imports: [JwtModule, ConfigModule.forRoot({ isGlobal: true })],
      providers: [
        AuthUserUseCase,
        { provide: USERS_REPOSITORY_TOKEN, useClass: InMemoryUserRepository },
        { provide: DB_ID_TOKEN, useValue: imdb_id },
      ],
    }).compile();

    useCase = module.get<AuthUserUseCase>(AuthUserUseCase);

    const { creation_obj, user_entity } = createUser();

    defaultUserData = user_entity;
    originalUserPassword = creation_obj.password;

    getDb(imdb_id).users.push(defaultUserData);
  });

  afterEach(() => {
    removeDb(imdb_id);
  });

  it('should authenticate a user', async () => {
    const user = await useCase.execute({
      email: defaultUserData.email,
      password: originalUserPassword,
    });
    expect(user.id).toBeDefined();
  });

  it('should not foud a user with wrong email', async () => {
    const promise = useCase.execute({
      email: 'notfound@email.com',
      password: defaultUserData.password,
    });
    await expect(promise).rejects.toBeInstanceOf(InvalidCredential);
  });

  it('should not authenticate a user with wrong password', async () => {
    const promise = useCase.execute({
      email: defaultUserData.email,
      password: '123456bB!',
    });
    await expect(promise).rejects.toBeInstanceOf(InvalidCredential);
  });
});
