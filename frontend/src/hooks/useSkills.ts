import { useState, useEffect, useCallback } from 'react';
import { skillsService, type SkillRecord, type SkillCategory } from '../services/skillsService';

export interface CategorizedSkillsGroup {
  category: SkillCategory;
  skills: SkillRecord[];
}

export const FALLBACK_CATEGORIES: SkillCategory[] = [
  {
    id: 'cat-programming',
    name: 'Programming Languages',
    slug: 'programming-languages',
    description: 'Core compiled and interpreted programming languages.',
    iconKey: 'code',
    displayOrder: 1,
    isVisible: true,
  },
  {
    id: 'cat-frontend',
    name: 'Frontend Development',
    slug: 'frontend-development',
    description: 'User interface architectures, styling frameworks, and rendering.',
    iconKey: 'layers',
    displayOrder: 2,
    isVisible: true,
  },
  {
    id: 'cat-backend',
    name: 'Backend Development',
    slug: 'backend-development',
    description: 'Server runtimes, APIs, and microservice architectures.',
    iconKey: 'terminal',
    displayOrder: 3,
    isVisible: true,
  },
  {
    id: 'cat-databases',
    name: 'Databases',
    slug: 'databases',
    description: 'Relational database systems and SQL schemas.',
    iconKey: 'database',
    displayOrder: 4,
    isVisible: true,
  },
  {
    id: 'cat-tools',
    name: 'Developer Tools',
    slug: 'developer-tools',
    description: 'Version control, repositories, and development workflow tools.',
    iconKey: 'git-branch',
    displayOrder: 5,
    isVisible: true,
  },
];

export const FALLBACK_SKILLS: SkillRecord[] = [
  {
    id: 'skill-python',
    categoryId: 'cat-programming',
    categoryName: 'Programming Languages',
    name: 'Python',
    iconKey: 'python',
    description: 'Object-oriented programming, data structures, and algorithmic scripting.',
    proficiencyLevel: 'advanced',
    showProficiency: false,
    displayOrder: 1,
    isFeatured: true,
    isPublished: true,
    isDraft: false,
    isArchived: false,
    isVisible: true,
    relatedProjects: [],
    createdAt: '2025-08-01T00:00:00.000Z',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'skill-java',
    categoryId: 'cat-programming',
    categoryName: 'Programming Languages',
    name: 'Java',
    iconKey: 'coffee',
    description: 'Object-oriented design patterns, concurrency basics, and core data structures.',
    proficiencyLevel: 'intermediate',
    showProficiency: false,
    displayOrder: 2,
    isFeatured: true,
    isPublished: true,
    isDraft: false,
    isArchived: false,
    isVisible: true,
    relatedProjects: [],
    createdAt: '2025-08-01T00:00:00.000Z',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'skill-javascript',
    categoryId: 'cat-programming',
    categoryName: 'Programming Languages',
    name: 'JavaScript',
    iconKey: 'javascript',
    description: 'Modern ES6+, asynchronous promises, event loops, and client-side logic.',
    proficiencyLevel: 'advanced',
    showProficiency: false,
    displayOrder: 3,
    isFeatured: true,
    isPublished: true,
    isDraft: false,
    isArchived: false,
    isVisible: true,
    relatedProjects: [],
    createdAt: '2025-08-01T00:00:00.000Z',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'skill-html',
    categoryId: 'cat-frontend',
    categoryName: 'Frontend Development',
    name: 'HTML',
    iconKey: 'html',
    description: 'Semantic markup, accessibility principles, and document structuring.',
    proficiencyLevel: 'advanced',
    showProficiency: false,
    displayOrder: 4,
    isFeatured: false,
    isPublished: true,
    isDraft: false,
    isArchived: false,
    isVisible: true,
    relatedProjects: [],
    createdAt: '2025-08-01T00:00:00.000Z',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'skill-css',
    categoryId: 'cat-frontend',
    categoryName: 'Frontend Development',
    name: 'CSS',
    iconKey: 'css',
    description: 'Responsive flexbox, grid layouts, custom variables, and modern styling.',
    proficiencyLevel: 'advanced',
    showProficiency: false,
    displayOrder: 5,
    isFeatured: false,
    isPublished: true,
    isDraft: false,
    isArchived: false,
    isVisible: true,
    relatedProjects: [],
    createdAt: '2025-08-01T00:00:00.000Z',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'skill-react',
    categoryId: 'cat-frontend',
    categoryName: 'Frontend Development',
    name: 'React',
    iconKey: 'react',
    description: 'Functional component architecture, custom hooks, and state management.',
    proficiencyLevel: 'advanced',
    showProficiency: false,
    displayOrder: 6,
    isFeatured: true,
    isPublished: true,
    isDraft: false,
    isArchived: false,
    isVisible: true,
    relatedProjects: [],
    createdAt: '2025-08-01T00:00:00.000Z',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'skill-nodejs',
    categoryId: 'cat-backend',
    categoryName: 'Backend Development',
    name: 'Node.js',
    iconKey: 'nodejs',
    description: 'Event-driven server runtimes, RESTful API design, and middleware architecture.',
    proficiencyLevel: 'intermediate',
    showProficiency: false,
    displayOrder: 7,
    isFeatured: true,
    isPublished: true,
    isDraft: false,
    isArchived: false,
    isVisible: true,
    relatedProjects: [],
    createdAt: '2025-08-01T00:00:00.000Z',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'skill-sql',
    categoryId: 'cat-databases',
    categoryName: 'Databases',
    name: 'SQL',
    iconKey: 'database',
    description: 'Relational data modeling, querying, aggregations, and index structures.',
    proficiencyLevel: 'intermediate',
    showProficiency: false,
    displayOrder: 8,
    isFeatured: true,
    isPublished: true,
    isDraft: false,
    isArchived: false,
    isVisible: true,
    relatedProjects: [],
    createdAt: '2025-08-01T00:00:00.000Z',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'skill-git',
    categoryId: 'cat-tools',
    categoryName: 'Developer Tools',
    name: 'Git',
    iconKey: 'git',
    description: 'Distributed version control, branching strategies, rebase, and merge resolution.',
    proficiencyLevel: 'advanced',
    showProficiency: false,
    displayOrder: 9,
    isFeatured: false,
    isPublished: true,
    isDraft: false,
    isArchived: false,
    isVisible: true,
    relatedProjects: [],
    createdAt: '2025-08-01T00:00:00.000Z',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'skill-github',
    categoryId: 'cat-tools',
    categoryName: 'Developer Tools',
    name: 'GitHub',
    iconKey: 'github',
    description: 'Remote repository management, issue tracking, and collaborative code reviews.',
    proficiencyLevel: 'advanced',
    showProficiency: false,
    displayOrder: 10,
    isFeatured: false,
    isPublished: true,
    isDraft: false,
    isArchived: false,
    isVisible: true,
    relatedProjects: [],
    createdAt: '2025-08-01T00:00:00.000Z',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'skill-threejs',
    categoryId: 'cat-frontend',
    categoryName: 'Frontend Development',
    name: 'Three.js / WebGL',
    iconKey: 'threejs',
    description: 'Real-time 3D rendering engines, custom shaders, and scene graph architectures.',
    proficiencyLevel: 'advanced',
    showProficiency: false,
    displayOrder: 11,
    isFeatured: true,
    isPublished: true,
    isDraft: false,
    isArchived: false,
    isVisible: true,
    relatedProjects: [],
    createdAt: '2025-08-01T00:00:00.000Z',
    updatedAt: new Date().toISOString(),
  },
];

export function useSkills() {
  const [skills, setSkills] = useState<SkillRecord[]>(FALLBACK_SKILLS);
  const [categories, setCategories] = useState<SkillCategory[]>(FALLBACK_CATEGORIES);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSkillsData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const [skillsData, categoriesData] = await Promise.all([
        skillsService.getPublicSkills(),
        skillsService.getPublicCategories(),
      ]);

      if (Array.isArray(skillsData) && skillsData.length > 0) {
        setSkills(skillsData);
      }
      if (Array.isArray(categoriesData) && categoriesData.length > 0) {
        setCategories(categoriesData);
      }
    } catch (err: any) {
      console.warn('[useSkills] Using fallback confirmed skills:', err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSkillsData();
  }, [fetchSkillsData]);

  // Group skills by category
  const groupedSkills: CategorizedSkillsGroup[] = categories
    .filter((cat) => cat.isVisible)
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .map((category) => ({
      category,
      skills: skills.filter(
        (s) => (s.categoryId === category.id || s.categoryName === category.name) && s.isVisible !== false
      ),
    }))
    .filter((group) => group.skills.length > 0);

  return {
    skills,
    categories,
    groupedSkills,
    isLoading,
    error,
    refetch: fetchSkillsData,
  };
}
