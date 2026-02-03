import { DefaultError } from '../../utils/errors';

export class InvalidCreationData extends DefaultError {
  constructor() {
    super('Invalid creation data');
  }
}
