import {
  CompanyInfosAttributes,
  CompanyInfosCreationAttributes,
} from '@/database/models/company-infos';
import { createToken } from '@/utils/nest';

export const COMPANY_INFOS_REPOSITORY_TOKEN = createToken('CompanyInfos');

export interface CompanyInfosRepositoryInterface {
  getByUserId: (user_id: string) => Promise<CompanyInfosAttributes | null>;
  upsert: (data: CompanyInfosCreationAttributes) => Promise<void>;
}
