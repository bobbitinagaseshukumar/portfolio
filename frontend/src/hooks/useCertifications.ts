import { useState, useEffect, useCallback } from 'react';
import { certificationsService } from '../services/certificationsService';
import type { CertificationRecord } from '../services/certificationsService';

export function useCertifications(options?: {
  category?: string;
  search?: string;
  featured?: boolean;
  placement?: 'homepage' | 'section';
}) {
  const [certifications, setCertifications] = useState<CertificationRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCertifications = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await certificationsService.getCertifications(options);
      setCertifications(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load certifications');
    } finally {
      setIsLoading(false);
    }
  }, [options?.category, options?.search, options?.featured, options?.placement]);

  useEffect(() => {
    fetchCertifications();
  }, [fetchCertifications]);

  return {
    certifications,
    isLoading,
    error,
    refetch: fetchCertifications,
  };
}
