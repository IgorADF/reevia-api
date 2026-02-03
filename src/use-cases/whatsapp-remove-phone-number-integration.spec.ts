import { createUser } from '@/utils/tests/users';
import { Test, TestingModule } from '@nestjs/testing';
import {
  createDb,
  DB_ID_TOKEN,
  getDb,
  removeDb,
} from '@/repositories/in-memory/db/InMemoryDB';
import { UserAttributes } from '@/database/models/user.model';
import { WhatsappRemovePhoneNumberIntegrateUseCase } from './whatsapp-remove-phone-number-integration';
import { CONNECTED_PHONES_REPOSITORY_TOKEN } from '@/repositories/interfaces/connected-phones.interface';
import { InMemoryConnectedPhonesRepository } from '@/repositories/in-memory/connected-phones.repository';
import { API_WHATSAPP_TOKEN } from '@/api-whatsapp/api-whatsapp.interface';
import { createConnectedPhone } from '@/utils/tests/connected-phones';
import { ConnectedPhonesAttributes } from '@/database/models/connected-phones.model';
import { EntityNotFound } from './errors/EntityNotFound';
import { TestApiWhatsappService } from '@/api-whatsapp/test-api-whatsapp.service';

let useCase: WhatsappRemovePhoneNumberIntegrateUseCase;
let imdb_id: string;

let user_data: UserAttributes;
let connected_phone_data: ConnectedPhonesAttributes;

describe('WhatsappRemovePhoneNumberIntegrateUseCase', () => {
  beforeEach(async () => {
    imdb_id = createDb();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        { provide: DB_ID_TOKEN, useValue: imdb_id },
        WhatsappRemovePhoneNumberIntegrateUseCase,
        {
          provide: CONNECTED_PHONES_REPOSITORY_TOKEN,
          useClass: InMemoryConnectedPhonesRepository,
        },
        { provide: API_WHATSAPP_TOKEN, useClass: TestApiWhatsappService },
      ],
    }).compile();

    useCase = module.get<WhatsappRemovePhoneNumberIntegrateUseCase>(
      WhatsappRemovePhoneNumberIntegrateUseCase,
    );

    const new_user = createUser();
    user_data = new_user.user_entity;

    const new_connected_phone = createConnectedPhone({ user_id: user_data.id });
    connected_phone_data = new_connected_phone.entity;

    getDb(imdb_id).users.push(user_data);
    getDb(imdb_id).connectedPhones.push(connected_phone_data);
  });

  afterEach(() => {
    removeDb(imdb_id);
  });

  it('throw EntityNotFound if no connected_phones is found', async () => {
    const promise = useCase.execute('randon', 'randon');
    await expect(promise).rejects.toBeInstanceOf(EntityNotFound);
  });

  it('should execute normal flow', async () => {
    const promise = useCase.execute(connected_phone_data.id, user_data.id);
    await expect(promise).resolves.toBeFalsy();
  });
});
