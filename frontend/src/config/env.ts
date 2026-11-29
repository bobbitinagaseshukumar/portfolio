/**
 * Type-safe environment configuration helper for Frontend
 */
export const ENV = {
  API_BASE_URL:
    (import.meta as any).env?.VITE_API_BASE_URL ||
    (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
      ? 'http://localhost:5000/api'
      : 'https://portfolio-3v5j.onrender.com/api'),
  SUPABASE_URL: (import.meta as any).env?.VITE_SUPABASE_URL || 'https://hwxfrbxpbvpsuzdhlbtn.supabase.co',
  SUPABASE_ANON_KEY:
    (import.meta as any).env?.VITE_SUPABASE_ANON_KEY ||
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh3eGZyYnhwYnZwc3V6ZGhsdG4iLCJyb2xlIjoiYW5vbiIsImlhdCI6MTczODk1MDAwMCwiZXhwIjoyMDU0NTI2MDAwfQ.placeholder',
  IS_PRODUCTION: (import.meta as any).env?.PROD ?? false,
  IS_DEVELOPMENT: (import.meta as any).env?.DEV ?? true,
};
