export { env, type EnvironmentConfig } from './env';
export { getCorsOptions } from './cors';
export { serverConfig } from './serverConfig';

import { env } from './env';
import { serverConfig } from './serverConfig';

export const config = {
  ...serverConfig,
  frontendUrl: env.FRONTEND_URL,
  backendUrl: env.BACKEND_URL,
  supabaseUrl: env.SUPABASE_URL,
  supabaseAnonKey: env.SUPABASE_ANON_KEY,
  supabaseServiceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY,
  isProduction: env.NODE_ENV === 'production',
  isTest: env.NODE_ENV === 'test',
};

export default config;
