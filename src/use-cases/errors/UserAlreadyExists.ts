import { DefaultError } from '../../utils/errors';

export class UserAlreadyExists extends DefaultError {
  constructor() {
    super('Usuário already exists');
  }
}
