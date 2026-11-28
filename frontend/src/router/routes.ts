export const APP_ROUTES = {
  HOME: '/',
  ADMIN_LOGIN: '/admin',
  ADMIN_DASHBOARD: '/admin/dashboard',
  ENGINE_TEST: '/engine-test',
} as const;

export type AppRoute = typeof APP_ROUTES[keyof typeof APP_ROUTES];
