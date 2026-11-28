import { useState, useEffect, useCallback } from 'react';
import { educationService, type EducationRecord } from '../services/educationService';

export const FALLBACK_EDUCATION: EducationRecord[] = [
  {
    id: 'edu-vignan-lara-csm',
    institution: 'Vignan Lara Institute of Technology & Science',
    institutionLogoUrl: '',
    degree: 'B.Tech',
    fieldOfStudy: 'Computer Science and Machine Learning (CSM)',
    educationLevel: 'undergraduate',
    startDate: '2025-08-01',
    endDate: '2029-06-30',
    isCurrent: true,
    gradeScore: '9.2',
    gradingSystem: 'CGPA',
    location: 'Vadlamudi, Guntur, Andhra Pradesh, India',
    description:
      'Pursuing foundational studies in Computer Science and Engineering with specialization in Machine Learning, modern web architectures, distributed systems, and real-time 3D simulation.',
    relevantSubjects: [
      'Data Structures & Algorithms',
      'Machine Learning Foundations',
      'Database Management Systems (SQL & Relational Models)',
      'Full-Stack Software Engineering',
      'Object-Oriented Programming (Java & Python)',
      'Discrete Mathematics & Linear Algebra',
    ],
    displayOrder: 1,
    isVisible: true,
    isPublished: true,
    isDraft: false,
    isArchived: false,
    achievements: [
      {
        id: 'ach-vignan-1',
        educationId: 'edu-vignan-lara-csm',
        title: 'Academic Excellence Award — Semester Distinction',
        description: 'Recognized for achieving 9.2 CGPA in foundational core computing and mathematical sciences coursework.',
        category: 'Academic Distinction',
        dateAwarded: '2025-12-15',
        isVisible: true,
      },
      {
        id: 'ach-vignan-2',
        educationId: 'edu-vignan-lara-csm',
        title: 'Smart Systems & AI Hackathon Finalist',
        description: 'Developed prototype intelligent decision agent integrating computer vision and automated reasoning.',
        category: 'Hackathon / Contest',
        dateAwarded: '2026-02-20',
        isVisible: true,
      },
    ],
    documents: [],
    createdAt: '2025-08-01T00:00:00.000Z',
    updatedAt: new Date().toISOString(),
  },
];

export function useEducation() {
  const [records, setRecords] = useState<EducationRecord[]>(FALLBACK_EDUCATION);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEducation = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await educationService.getPublicEducation();
      if (Array.isArray(data) && data.length > 0) {
        setRecords(data);
      }
    } catch (err: any) {
      console.warn('[useEducation] Using fallback academic credentials:', err.message);
      // Keep static verified baseline on network fallback
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEducation();
  }, [fetchEducation]);

  return {
    records,
    isLoading,
    error,
    refetch: fetchEducation,
  };
}
