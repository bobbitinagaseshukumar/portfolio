export const ADMIN_ROUTES = {
  LOGIN: '/admin/login',
  VERIFY_OTP: '/admin/verify-otp',
  DASHBOARD: '/admin/dashboard',
  PROFILE: '/admin/profile',
  EDUCATION: '/admin/education',
  SKILLS: '/admin/skills',
  PROJECTS: '/admin/projects',
  EXPERIENCE: '/admin/experience',
  ACHIEVEMENTS: '/admin/achievements',
  CERTIFICATIONS: '/admin/certifications',
  RESUME: '/admin/resume',
  DOCUMENTS: '/admin/documents',
  MEDIA: '/admin/media',
  MESSAGES: '/admin/messages',
  WEBSITE_SETTINGS: '/admin/website-settings',
  ACTIVITY_LOGS: '/admin/activity-logs',
} as const;

export const APP_ROUTES = {
  HOME: '/',
  ENGINE_TEST: '/engine-test',
  ...ADMIN_ROUTES,
} as const;

export type AppRoute = typeof APP_ROUTES[keyof typeof APP_ROUTES];
