import apiClient from '@/lib/api/client';
import { Movie } from '@/types';

export interface GetAllMoviesParams {
  search?: string;
  genre?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export const movieService = {
  async getAllMovies(params?: GetAllMoviesParams): Promise<Movie[]> {
    const queryParams = new URLSearchParams();
    if (params?.search) queryParams.append('search', params.search);
    if (params?.genre) queryParams.append('genre', params.genre);
    if (params?.sortBy) queryParams.append('sortBy', params.sortBy);
    if (params?.sortOrder) queryParams.append('sortOrder', params.sortOrder);

    const queryString = queryParams.toString();
    const url = `/movies${queryString ? `?${queryString}` : ''}`;
    
    const response = await apiClient.get<Movie[]>(url);
    return response.data;
  },

  async getMovieById(id: number): Promise<Movie> {
    const response = await apiClient.get<Movie>(`/movies/${id}`);
    return response.data;
  },

  async createMovie(movie: Omit<Movie, 'id' | 'createdAt' | 'updatedAt'>): Promise<Movie> {
    const response = await apiClient.post<Movie>('/movies', movie);
    return response.data;
  },

  async updateMovie(id: number, movie: Omit<Movie, 'id' | 'createdAt' | 'updatedAt'>): Promise<Movie> {
    const response = await apiClient.put<Movie>(`/movies/${id}`, { ...movie, id });
    return response.data;
  },

  async deleteMovie(id: number): Promise<void> {
    await apiClient.delete(`/movies/${id}`);
  },
};
