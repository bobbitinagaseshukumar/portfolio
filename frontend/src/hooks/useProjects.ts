import { useState, useEffect, useCallback } from 'react';
import { projectsService } from '../services/projectsService';
import type { ProjectRecord, ProjectCategory } from '../services/projectsService';

export function useProjects(options?: {
  category?: string;
  search?: string;
  featured?: boolean;
  placement?: 'homepage' | 'projects';
}) {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [categories, setCategories] = useState<ProjectCategory[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProjects = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const [projData, catData] = await Promise.all([
        projectsService.getProjects(options),
        projectsService.getCategories(),
      ]);
      setProjects(projData);
      setCategories(catData);
    } catch (err: any) {
      setError(err.message || 'Failed to load projects');
    } finally {
      setIsLoading(false);
    }
  }, [options?.category, options?.search, options?.featured, options?.placement]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  return {
    projects,
    categories,
    isLoading,
    error,
    refetch: fetchProjects,
  };
}

export function useProjectDetail(slugOrId: string) {
  const [project, setProject] = useState<ProjectRecord | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slugOrId) return;
    let isMounted = true;
    setIsLoading(true);

    projectsService.getProjectBySlug(slugOrId)
      .then((data) => {
        if (isMounted) setProject(data);
      })
      .catch((err) => {
        if (isMounted) setError(err.message || 'Project not found');
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [slugOrId]);

  return { project, isLoading, error };
}
