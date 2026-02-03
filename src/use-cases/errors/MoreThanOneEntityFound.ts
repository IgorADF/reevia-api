import { DefaultError } from '../../utils/errors';

export class MoreThanOneEntityFound extends DefaultError {
  constructor() {
    super('More than one entity found');
  }
}
