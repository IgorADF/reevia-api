import { DefaultError } from '@/utils/errors';

export class NoAvailableSchedule extends DefaultError {
  constructor() {
    super('No available schedule');
  }
}
