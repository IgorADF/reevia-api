import { DefaultError } from '../../../utils/errors';

export class InvalidInputForAgents extends DefaultError {
  constructor() {
    super('Invalid input for angets');
  }
}
