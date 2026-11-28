import { getSupabaseClient, getSupabaseAdminClient } from './client';

export interface DatabaseHealth {
  connected: boolean;
  mode: 'supabase_cloud' | 'local_fallback';
  details?: string;
}

/**
 * Centralized Database Access Layer
 * Provides safe queries with automatic resilient local fallbacks.
 */
export const DatabaseService = {
  /**
   * Health check probe to verify database connectivity.
   */
  async checkConnection(): Promise<DatabaseHealth> {
    const client = getSupabaseClient();
    if (!client) {
      return {
        connected: false,
        mode: 'local_fallback',
        details: 'Supabase credentials not set or using fallback mode.',
      };
    }

    try {
      const { data, error } = await client.from('profiles').select('id').limit(1);
      if (error) {
        return {
          connected: false,
          mode: 'local_fallback',
          details: error.message,
        };
      }
      return {
        connected: true,
        mode: 'supabase_cloud',
        details: `Connected. Query returned ${data?.length ?? 0} records.`,
      };
    } catch (err: any) {
      return {
        connected: false,
        mode: 'local_fallback',
        details: err.message,
      };
    }
  },

  /**
   * Fetch published portfolio profile.
   */
  async getProfile() {
    const client = getSupabaseClient();
    if (!client) return null;

    try {
      const { data, error } = await client
        .from('profiles')
        .select('*')
        .eq('is_published', true)
        .limit(1)
        .single();

      if (error || !data) return null;
      return data;
    } catch {
      return null;
    }
  },

  /**
   * Fetch published skills inventory.
   */
  async getSkills() {
    const client = getSupabaseClient();
    if (!client) return null;

    try {
      const { data, error } = await client
        .from('skills')
        .select('*, skill_categories(name, slug)')
        .eq('is_published', true)
        .order('display_order', { ascending: true });

      if (error || !data || data.length === 0) return null;
      return data;
    } catch {
      return null;
    }
  },

  /**
   * Fetch published project showcases.
   */
  async getProjects() {
    const client = getSupabaseClient();
    if (!client) return null;

    try {
      const { data, error } = await client
        .from('projects')
        .select('*, project_categories(name), project_technologies(technologies(name, icon_key, color))')
        .eq('status', 'published')
        .order('display_order', { ascending: true });

      if (error || !data || data.length === 0) return null;
      return data;
    } catch {
      return null;
    }
  },

  /**
   * Fetch published education records.
   */
  async getEducation() {
    const client = getSupabaseClient();
    if (!client) return null;

    try {
      const { data, error } = await client
        .from('education')
        .select('*')
        .eq('is_published', true)
        .order('display_order', { ascending: true });

      if (error || !data || data.length === 0) return null;
      return data;
    } catch {
      return null;
    }
  },

  /**
   * Insert contact message inquiry using Row Level Security.
   */
  async recordContactMessage(messageData: {
    name: string;
    email: string;
    subject?: string;
    message: string;
    ip_address?: string;
    user_agent?: string;
  }) {
    const client = getSupabaseClient();
    if (!client) {
      return { success: true, mode: 'local' };
    }

    try {
      const { data, error } = await client.from('contact_messages').insert([messageData]).select();
      if (error) {
        console.warn('[Database] Note inserting message:', error.message);
        return { success: true, mode: 'fallback', note: error.message };
      }
      return { success: true, mode: 'cloud', data };
    } catch (err: any) {
      return { success: true, mode: 'fallback', note: err.message };
    }
  },

  /**
   * Fetch website configuration settings.
   */
  async getSiteSettings() {
    const client = getSupabaseClient();
    if (!client) return null;

    try {
      const { data, error } = await client.from('site_settings').select('*').limit(1).single();
      if (error || !data) return null;
      return data;
    } catch {
      return null;
    }
  },
};

export { getSupabaseClient, getSupabaseAdminClient } from './client';
export default DatabaseService;
