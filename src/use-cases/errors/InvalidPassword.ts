import { DefaultError } from '../../utils/errors';

export class InvalidPassword extends DefaultError {
  constructor() {
    super(
      'Password must contain at least 6 characters, 1 uppercase letter, 1 lowercase letter and 1 special character',
    );
  }
}
