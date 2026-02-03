import { DefaultError } from '../../utils/errors';

export class InvalidDataUpdate extends DefaultError {
  constructor() {
    super('Invalid data to be updated');
  }
}
