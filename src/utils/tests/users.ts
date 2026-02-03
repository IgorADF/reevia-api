import { faker } from '@faker-js/faker';
import { hashPassword } from '../bcrypt';
import {
  UserAttributes,
  UserCreationAttributes,
} from '@/database/models/user.model';

export interface CreateUserInterface {
  user_entity: UserAttributes;
  creation_obj: UserCreationAttributes;
}

const defaultPassword = '123456aA!';
const defaultEmail = 'user@email.com';

export function createUser(): CreateUserInterface {
  const name = faker.person.fullName();

  return {
    user_entity: {
      id: faker.string.uuid(),
      email: faker.internet.email(),
      name,
      password: hashPassword(defaultPassword),
      is_first_login: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    creation_obj: {
      password: defaultPassword,
      is_first_login: true,
      name,
      email: defaultEmail,
    },
  };
}
