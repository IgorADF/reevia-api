import { DefaultError } from '../../utils/errors';

export class EntityAlreadyExists extends DefaultError {
  constructor() {
    super('Entity already exists');
  }
}
