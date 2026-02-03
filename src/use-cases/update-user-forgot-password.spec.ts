import { createUser } from '@/utils/tests/users';
import { Test, TestingModule } from '@nestjs/testing';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { UpdateUserForgotPassword } from './update-user-forgot-password';
import { Env } from '@/env/env';
import { awaitTime } from '@/utils/await';
import { generatePassword } from '@/utils/password';
import { ExpiredCredential } from './errors/ExpiredCredential';
import { InvalidPassword } from './errors/InvalidPassword';
import {
  createDb,
  DB_ID_TOKEN,
  getDb,
  removeDb,
} from '@/repositories/in-memory/db/InMemoryDB';
import { InMemoryUserRepository } from '@/repositories/in-memory/users.repository';
import { USERS_REPOSITORY_TOKEN } from '@/repositories/interfaces/users.interface';

let useCase: UpdateUserForgotPassword;
let jwtService: JwtService;
let configService: ConfigService<Env, true>;
let imdb_id: string;
// let rep: InMemoryUserRepository;

let user_id: string;

describe('UpdateUserForgotPassword', () => {
  beforeEach(async () => {
    imdb_id = createDb();

    const module: TestingModule = await Test.createTestingModule({
      imports: [JwtModule, ConfigModule.forRoot({ isGlobal: true })],
      providers: [
        { provide: DB_ID_TOKEN, useValue: imdb_id },
        UpdateUserForgotPassword,
        { provide: USERS_REPOSITORY_TOKEN, useClass: InMemoryUserRepository },
      ],
    }).compile();

    useCase = module.get<UpdateUserForgotPassword>(UpdateUserForgotPassword);
    jwtService = module.get<JwtService>(JwtService);
    configService = module.get<ConfigService<Env, true>>(ConfigService);
    // rep = module.get<InMemoryUserRepository>(USERS_REPOSITORY_TOKEN);

    const newUser = createUser();
    user_id = newUser.user_entity.id;
    getDb(imdb_id).users.push(newUser.user_entity);
  });

  afterEach(() => {
    removeDb(imdb_id);
  });

  it('should throw InvalidPassword', async () => {
    const recoverSecret = configService.get('RECOVER_PASSWORD_TOKEN_SECRET', {
      infer: true,
    });

    const recover_token = jwtService.sign(
      { user_id },
      { secret: recoverSecret, expiresIn: '1000s' },
    );

    await awaitTime(10);

    const new_password = 'pass_to_throw';

    const promise = useCase.execute(recover_token, { new_password });

    await expect(promise).rejects.toBeInstanceOf(InvalidPassword);
  });

  it('should throw ExpiredCredential', async () => {
    const recoverSecret = configService.get('RECOVER_PASSWORD_TOKEN_SECRET', {
      infer: true,
    });

    const recover_token = jwtService.sign(
      { user_id },
      { secret: recoverSecret, expiresIn: '1ms' },
    );

    await awaitTime(10);

    const new_password = generatePassword();

    const promise = useCase.execute(recover_token, { new_password });

    await expect(promise).rejects.toBeInstanceOf(ExpiredCredential);
  });

  it('should update user password with recover token metada', async () => {
    const recoverSecret = configService.get('RECOVER_PASSWORD_TOKEN_SECRET', {
      infer: true,
    });

    const recover_token = jwtService.sign(
      { user_id },
      { secret: recoverSecret, expiresIn: '1h' },
    );

    const old_hashed_password = getDb(imdb_id).users.find(
      (e) => e.id === user_id,
    )?.password;
    if (!old_hashed_password) throw new Error('User not found');

    const new_password = generatePassword();
    const promise = useCase.execute(recover_token, { new_password });

    await expect(promise).resolves.toBeFalsy();

    const new_hashed_password = getDb(imdb_id).users.find(
      (e) => e.id === user_id,
    )?.password;

    expect(old_hashed_password).not.toBe(new_hashed_password);
    expect(new_password).not.toBe(new_hashed_password);
  });
});
