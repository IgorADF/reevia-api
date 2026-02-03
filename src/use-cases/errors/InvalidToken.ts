import { DefaultError } from '../../utils/errors';

export class InvalidToken extends DefaultError {
  constructor() {
    super('Invalid token');
  }
}
