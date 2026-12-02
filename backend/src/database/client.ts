import dns from 'dns';
try {
  dns.setDefaultResultOrder('ipv4first');
} catch {}

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Pool, QueryResult, QueryResultRow } from 'pg';
import { env } from '../config/env';

let publicClient: SupabaseClient | null = null;
let adminClient: SupabaseClient | null = null;
let pgPool: Pool | null = null;

/**
 * Returns a PostgreSQL connection pool for direct relational queries.
 */
export const getPgPool = (): Pool | null => {
  if (!env.DATABASE_URL) {
    return null;
  }

  if (!pgPool) {
    pgPool = new Pool({
      connectionString: env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 12000,
    });

    pgPool.on('error', (err) => {
      console.warn('[PgPool Warning]:', err.message);
    });
  }

  return pgPool;
};

/**
 * Executes a parameterized SQL query with automatic retry on transient serverless wake errors.
 */
export const queryPg = async <T extends QueryResultRow = any>(
  text: string,
  params: any[] = []
): Promise<QueryResult<T> | null> => {
  const pool = getPgPool();
  if (!pool) return null;
  try {
    return await pool.query<T>(text, params);
  } catch (err: any) {
    const code = err?.code || '';
    const transient = ['EAI_AGAIN', 'ETIMEDOUT', 'ECONNRESET'].includes(code) || (err?.message || '').includes('EAI_AGAIN');
    if (transient && env.NODE_ENV !== 'test') {
      await new Promise((r) => setTimeout(r, 300));
      try {
        return await pool.query<T>(text, params);
      } catch (retryErr: any) {
        console.warn(`[queryPg Error] Query retry failed: "${text.slice(0, 80)}...":`, retryErr.message);
        return null;
      }
    }
    console.warn(`[queryPg Error] Query failed: "${text.slice(0, 80)}...":`, err.message);
    return null;
  }
};

/**
 * Returns the public anonymous Supabase client.
 * Safe for public reads according to Row Level Security policies.
 */
export const getSupabaseClient = (): SupabaseClient | null => {
  if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) {
    return null;
  }

  if (!publicClient) {
    publicClient = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }

  return publicClient;
};

/**
 * Returns the privileged Supabase client with the service-role key.
 * Strictly used by server-side processes for administrative tasks.
 * NEVER exposed to client or browser code.
 */
export const getSupabaseAdminClient = (): SupabaseClient | null => {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    return null;
  }

  if (!adminClient) {
    adminClient = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }

  return adminClient;
};
