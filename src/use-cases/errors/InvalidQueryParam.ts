import { DefaultError } from '../../utils/errors';

export class InvalidQueryParam extends DefaultError {
  constructor() {
    super('Invalid query param');
  }
}
