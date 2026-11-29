import { useState, useEffect, useCallback } from 'react';
import { experienceService } from '../services/experienceService';
import type { ExperienceRecord } from '../services/experienceService';

export function useExperience(options?: { category?: string; type?: string; search?: string }) {
  const [experiences, setExperiences] = useState<ExperienceRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchExperience = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await experienceService.getExperience(options);
      setExperiences(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load experience records');
    } finally {
      setIsLoading(false);
    }
  }, [options?.category, options?.type, options?.search]);

  useEffect(() => {
    fetchExperience();
  }, [fetchExperience]);

  return {
    experiences,
    isLoading,
    error,
    refetch: fetchExperience,
  };
}
