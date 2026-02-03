import { DefaultError } from '@/utils/errors';

export class InvalidDuration extends DefaultError {
  constructor() {
    super('Invalid duration');
  }
}
