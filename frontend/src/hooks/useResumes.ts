import { useState, useEffect, useCallback } from 'react';
import { resumeService, type ResumeItem, type ResumeStats } from '../services/resumeService';

export function useResumes(isAdmin = false) {
  const [resumes, setResumes] = useState<ResumeItem[]>([]);
  const [defaultResume, setDefaultResumeState] = useState<ResumeItem | null>(null);
  const [stats, setStats] = useState<ResumeStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const fetchResumes = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      if (isAdmin) {
        const data = await resumeService.getAllResumesAdmin();
        setResumes(data.resumes);
        setStats(data.stats);
        const def = data.resumes.find((r) => r.is_default) || data.resumes[0] || null;
        setDefaultResumeState(def);
      } else {
        const list = await resumeService.getPublicResumes({
          category: selectedCategory !== 'all' ? selectedCategory : undefined,
          search: searchQuery || undefined,
        });
        setResumes(list);

        try {
          const def = await resumeService.getDefaultResume();
          setDefaultResumeState(def);
        } catch {
          setDefaultResumeState(list.find((r) => r.is_default) || list[0] || null);
        }
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load resumes');
    } finally {
      setLoading(false);
    }
  }, [isAdmin, selectedCategory, searchQuery]);

  useEffect(() => {
    fetchResumes();
  }, [fetchResumes]);

  const setDefaultResume = async (id: string) => {
    try {
      const updated = await resumeService.setDefaultResume(id);
      await fetchResumes();
      return updated;
    } catch (err: any) {
      setError(err.message || 'Failed to set default resume');
      throw err;
    }
  };

  const togglePublish = async (id: string, publish: boolean) => {
    try {
      const updated = await resumeService.togglePublish(id, publish);
      await fetchResumes();
      return updated;
    } catch (err: any) {
      setError(err.message || 'Failed to toggle publication');
      throw err;
    }
  };

  const deleteResume = async (id: string) => {
    try {
      await resumeService.deleteResume(id);
      await fetchResumes();
    } catch (err: any) {
      setError(err.message || 'Failed to delete resume');
      throw err;
    }
  };

  const reorderResumes = async (ids: string[]) => {
    try {
      const reordered = await resumeService.reorderResumes(ids);
      setResumes(reordered);
    } catch (err: any) {
      setError(err.message || 'Failed to reorder resumes');
      throw err;
    }
  };

  const restoreDefaults = async () => {
    try {
      await resumeService.restoreDefaults();
      await fetchResumes();
    } catch (err: any) {
      setError(err.message || 'Failed to restore baseline resumes');
      throw err;
    }
  };

  return {
    resumes,
    defaultResume,
    stats,
    loading,
    error,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    refreshResumes: fetchResumes,
    setDefaultResume,
    togglePublish,
    deleteResume,
    reorderResumes,
    restoreDefaults,
  };
}

export default useResumes;
