import dotenv from 'dotenv';
dotenv.config();

export interface EnvironmentConfig {
  NODE_ENV: 'development' | 'production' | 'test';
  PORT: number;
  FRONTEND_URL: string;
  BACKEND_URL: string;
  DATABASE_URL: string;
  SUPABASE_URL: string;
  SUPABASE_ANON_KEY: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
}

/**
 * Validates and normalizes all environment variables on startup.
 */
function validateEnvironment(): EnvironmentConfig {
  const nodeEnv = (process.env.NODE_ENV || 'development') as 'development' | 'production' | 'test';
  const port = parseInt(process.env.PORT || '5000', 10);

  if (isNaN(port) || port <= 0 || port > 65535) {
    console.warn(`[Config Warning] Invalid PORT: "${process.env.PORT}". Falling back to default port 5000.`);
  }

  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
  const backendUrl = process.env.BACKEND_URL || `http://localhost:${port || 5000}`;

  const defaultDatabaseUrl =
    'postgresql://neondb_owner:npg_aPKJIgU7yq2D@ep-broad-breeze-be8jyg0g-pooler.c-9.us-east-2.aws.neon.tech/neondb?sslmode=require';
  const databaseUrl = process.env.DATABASE_URL || defaultDatabaseUrl;

  const supabaseUrl = process.env.SUPABASE_URL || '';
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || '';
  const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

  // Log configuration status in development
  if (nodeEnv !== 'test') {
    const dbStatus = databaseUrl ? 'PostgreSQL Configured' : (supabaseUrl ? 'Supabase Configured' : 'Local Fallback');
    console.log(`[Env Init] Mode: ${nodeEnv} | Port: ${port} | DB: ${dbStatus}`);
  }

  return {
    get NODE_ENV() {
      return (process.env.NODE_ENV || nodeEnv) as 'development' | 'production' | 'test';
    },
    PORT: port || 5000,
    FRONTEND_URL: frontendUrl,
    BACKEND_URL: backendUrl,
    DATABASE_URL: databaseUrl,
    SUPABASE_URL: supabaseUrl,
    SUPABASE_ANON_KEY: supabaseAnonKey,
    SUPABASE_SERVICE_ROLE_KEY: supabaseServiceRoleKey,
  };
}

export const env = validateEnvironment();
export default env;
