// Application constants
export const APP_CONFIG = {
  name: "Patchwave",
  version: "0.1.0",
  description: "Collaborative audio production platform",
} as const;

// API endpoints
export const API_ENDPOINTS = {
  auth: {
    login: "/api/auth/login",
    register: "/api/auth/register",
    logout: "/api/auth/logout",
    refresh: "/api/auth/refresh",
  },
  projects: {
    list: "/api/projects",
    create: "/api/projects",
    get: (id: string) => `/api/projects/${id}`,
    update: (id: string) => `/api/projects/${id}`,
    delete: (id: string) => `/api/projects/${id}`,
  },
} as const;

// Local storage keys
export const STORAGE_KEYS = {
  authToken: "patchwave_auth_token",
  refreshToken: "patchwave_refresh_token",
  user: "patchwave_user",
  theme: "patchwave_theme",
} as const;
