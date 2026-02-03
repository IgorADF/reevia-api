import { DefaultError } from '../../utils/errors';

export class ExpiredToken extends DefaultError {
  constructor() {
    super('Expired token');
  }
}
