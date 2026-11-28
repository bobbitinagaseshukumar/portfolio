/**
 * Type-safe environment configuration helper for Frontend
 */
export const ENV = {
  API_BASE_URL: (import.meta as any).env?.VITE_API_BASE_URL || '/api',
  SUPABASE_URL: (import.meta as any).env?.VITE_SUPABASE_URL || 'https://hwxfrbxpbvpsuzdhlbtn.supabase.co',
  SUPABASE_ANON_KEY: (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '',
  IS_PRODUCTION: (import.meta as any).env?.PROD ?? false,
  IS_DEVELOPMENT: (import.meta as any).env?.DEV ?? true,
};
