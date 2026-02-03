import { DefaultError } from '@/utils/errors';

export class TwoStepVerificationPINMismatch extends DefaultError {
  constructor() {
    super('Two step verification PIN mismatch');
  }
}
