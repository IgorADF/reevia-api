import { DefaultError } from '@/utils/errors';

export class PhoneNumberTooManyRequests extends DefaultError {
  constructor() {
    super(
      'Registration or Deregistration failed because there were too many attempts for this phone number in a short period of time',
    );
  }
}
