import { z } from 'zod';

export const envSchema = z.object({
  PORT: z.string().transform(Number),
  NODE_ENV: z.enum(['development', 'test', 'production']),
  CLIENT_URL: z.string().url(),
  RECOVER_PASSWORD_TOKEN_SECRET: z.string().min(10),
  TZ: z
    .string()
    .refine((value) => value === 'UTC')
    .describe(
      'Set global usage of app as UTC timezone. Must exist here to nest set it. ',
    )
    .describe(
      'In test env, this is set directly is pakage.json scripts one it need to execute before the app starts.',
    ),

  OPENAI_API_KEY: z.string(),

  DATABASE_URL: z.string().url(),
  DATABASE_DIALECT: z
    .enum(['postgres', 'sqlite'])
    .describe(
      'Default is postgres. Sqlite is just a value for tests but is not being used as db.',
    ),

  JWT_AUTH_TOKEN_SECRET: z.string().min(10),
  JWT_REFRESH_TOKEN_SECRET: z.string().min(10),

  SEND_EMAILS: z.string().transform((value) => {
    return value === 'false' ? false : true;
  }),

  SHOULD_MOCK_WHATSAPP_API_RESPONSES: z
    .string()
    .transform((value) => value === 'true'),
  WHATSAPP_API_URL: z.string().url(),
  WHATSAPP_API_VERISON: z.string().min(2),
  WHATSAPP_APP_ID: z.string(),
  WHATSAPP_APP_SECRET: z.string(),
  WHATSAPP_WEBHOOK_TOKEN: z.string(),

  EMAIL_HOST: z.string().min(2),
  EMAIL_PORT: z.string().min(1).transform(Number),
  EMAIL_USER: z.string().min(2),
  EMAIL_PASSWORD: z.string().min(2),
});

export type Env = z.infer<typeof envSchema>;
