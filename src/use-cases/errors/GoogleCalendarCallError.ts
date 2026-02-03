import { DefaultError } from '../../utils/errors';

export class GoogleCalendarCallError extends DefaultError {
  constructor() {
    super('Error calling google agenda api');
  }
}
