import { DefaultError } from '../../utils/errors';

export class InvalidCredential extends DefaultError {
  constructor() {
    super('Invalid credentials');
  }
}
