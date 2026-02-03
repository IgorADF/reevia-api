import { DefaultError } from '../../utils/errors';

export class EntityNotFound extends DefaultError {
  constructor() {
    super('Entity not found');
  }
}
