// Common types that align with backend DTOs

export interface User {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  createdAt: string;
  updatedAt?: string;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

export interface Movie {
  id: number;
  title: string;
  genre?: string;
  rating?: number;
  posterUrl?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface MovieFormData {
  title: string;
  genre?: string;
  rating?: number;
  posterUrl?: string;
}

