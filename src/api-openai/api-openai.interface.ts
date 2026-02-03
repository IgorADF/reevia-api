import { createToken } from '@/utils/nest';

export const API_OPENAI_TOKEN = createToken('API_OPENAI_TOKEN');

export interface ApiOpenaiInterface {
  execute: ({ user_input }: { user_input: string }) => Promise<unknown>;
}
