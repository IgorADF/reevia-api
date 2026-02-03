import { SetMetadata } from '@nestjs/common';
import { randomUUID } from 'node:crypto';

/* Repository Token */
export const createToken = (defaultName: string) => {
  return Symbol('TOKEN_' + defaultName + '_' + randomUUID());
};

export const SHOULD_SKIP_GUARD_KEY = 'shouldSkipGuard';
export const SkipGuardValidation = () =>
  SetMetadata(SHOULD_SKIP_GUARD_KEY, true);
