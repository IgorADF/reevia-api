import { DefaultError } from '../../utils/errors';

export class ExpiredCredential extends DefaultError {
  constructor() {
    super('Credentials expired');
  }
}
