import { DefaultError } from '../../../utils/errors';

export class ApiAgentsCallError extends DefaultError {
  constructor() {
    super('Error calling agents api');
  }
}
