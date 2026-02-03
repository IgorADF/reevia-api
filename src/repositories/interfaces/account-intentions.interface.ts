import {
  AccountIntentionsAttributes,
  AccountIntentionsCreationAttributes,
  AccountIntentionsPartialAttributes,
  AccountIntentionsUpdateAttributes,
} from '@/database/models/account-intentions.model';
import { createToken } from '@/utils/nest';

export const ACCOUNT_INTENTIONS_REPOSITORY_TOKEN =
  createToken('ACCOUNT_INTENTIONS');

export interface AccountIntetionsRepositoryInterface {
  create: (
    data: AccountIntentionsCreationAttributes,
  ) => Promise<AccountIntentionsAttributes>;
  destroy: (where: AccountIntentionsPartialAttributes) => Promise<void>;
  get: (
    where: AccountIntentionsPartialAttributes,
  ) => Promise<AccountIntentionsAttributes | null>;
  update: (
    data: AccountIntentionsUpdateAttributes,
    id: string,
  ) => Promise<void>;
  removePastData: () => Promise<void>;
}
