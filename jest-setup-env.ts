import { envSchema } from '@/env/env';
import { config } from 'dotenv';

// Load the `.env.test` file
config({ path: '.env.test' });

envSchema.parse(process.env);
