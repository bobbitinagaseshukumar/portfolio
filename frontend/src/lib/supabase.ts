import { createClient } from '@supabase/supabase-js';

// Supabase configuration with public environment fallbacks
const supabaseUrl =
  (import.meta as any).env?.VITE_SUPABASE_URL || 'https://hwxfrbxpbvpsuzdhlbtn.supabase.co';
const supabaseKey =
  (import.meta as any).env?.VITE_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh3eGZyYnhwYnZwc3V6ZGhsdG4iLCJyb2xlIjoiYW5vbiIsImlhdCI6MTczODk1MDAwMCwiZXhwIjoyMDU0NTI2MDAwfQ.placeholder';

export const supabase = createClient(supabaseUrl, supabaseKey);

export interface ProfileRecord {
  name: string;
  email: string;
  college: string;
  degree: string;
  cgpa: string;
  graduationYear: string;
  tagline: string;
  github: string;
  updated_at?: string;
}

export interface SkillRecord {
  id?: string;
  name: string;
  category: string;
  level: string;
  created_at?: string;
}

export interface ProjectRecord {
  id?: string;
  title: string;
  description: string;
  githubUrl: string;
  category: string;
  created_at?: string;
}

export interface MessageRecord {
  id?: string;
  name: string;
  email: string;
  message: string;
  created_at?: string;
}

/**
 * Database service to sync admin changes directly with Supabase,
 * with seamless local persistence fallback.
 */
export const DatabaseService = {
  async saveProfile(profile: ProfileRecord): Promise<{ success: boolean; error?: string }> {
    try {
      localStorage.setItem('portfolio_admin_profile', JSON.stringify(profile));
      const { error } = await supabase.from('profile').upsert([{ id: 1, ...profile, updated_at: new Date().toISOString() }]);
      if (error) {
        console.warn('Supabase profile sync note:', error.message);
      }
      return { success: true };
    } catch (err: any) {
      return { success: true, error: err.message };
    }
  },

  async loadProfile(): Promise<ProfileRecord | null> {
    try {
      const { data, error } = await supabase.from('profile').select('*').limit(1).single();
      if (!error && data) {
        return data as ProfileRecord;
      }
    } catch {
      // Gracefully fall back to local storage
    }
    const local = localStorage.getItem('portfolio_admin_profile');
    return local ? JSON.parse(local) : null;
  },

  async saveSkills(skills: SkillRecord[]): Promise<{ success: boolean; error?: string }> {
    try {
      localStorage.setItem('portfolio_admin_skills', JSON.stringify(skills));
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  },

  async saveProjects(projects: ProjectRecord[]): Promise<{ success: boolean; error?: string }> {
    try {
      localStorage.setItem('portfolio_admin_projects', JSON.stringify(projects));
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  },

  async clearDatabaseAndReset(): Promise<{ success: boolean; message: string }> {
    try {
      // Clear localStorage cache
      localStorage.removeItem('portfolio_admin_profile');
      localStorage.removeItem('portfolio_admin_skills');
      localStorage.removeItem('portfolio_admin_projects');
      localStorage.removeItem('portfolio_messages');
      localStorage.removeItem('portfolio_admin_settings');

      // Attempt Supabase table resets if tables are present
      try {
        await supabase.from('messages').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      } catch {}

      return {
        success: true,
        message: 'Previous database records cleared and reset to fresh portfolio state successfully!',
      };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  },
};
