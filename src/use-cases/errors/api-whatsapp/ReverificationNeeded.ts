import { DefaultError } from '@/utils/errors';

export class ReverificationNeeded extends DefaultError {
  constructor() {
    super('Phone number needs to be verified before registering');
  }
}
