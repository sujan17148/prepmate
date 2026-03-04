type AppRouteKeys = 'home' | 'dashboard' | 'history' | 'settings';

type AppNavItems = {
  key: AppRouteKeys;
  label: string;
  to: string;
  requiresAuth?: boolean;
};

export const appNavItems: AppNavItems[] = [
  {
    key: 'home',
    label: 'Home',
    to: '/',
  },
  {
    key: 'dashboard',
    label: 'Dashboard',
    to: '/dashboard',
    requiresAuth: true,
  },
  {
    key: 'history',
    label: 'History',
    to: '/interview',
    requiresAuth: true,
  },
  {
    key: 'settings',
    label: 'Settings',
    to: '/settings',
    requiresAuth: true,
  },
];
