// Type definitions barrel exports
// Add your type definitions here as they are created

// Common types
export type ID = string | number;

// API response types
export interface ApiResponse<T = unknown> {
  data: T;
  success: boolean;
  message?: string;
  error?: string;
}

// User types
export interface User {
  id: ID;
  email: string;
  name: string;
  avatar?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Project types
export interface Project {
  id: ID;
  name: string;
  description?: string;
  ownerId: ID;
  collaborators: ID[];
  createdAt: Date;
  updatedAt: Date;
}
