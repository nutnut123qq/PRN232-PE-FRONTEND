'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { MovieForm } from '@/components/features/movies/MovieForm';
import { movieService } from '@/services/movieService';
import { MovieFormData, Movie } from '@/types';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2 } from 'lucide-react';

export default function EditMoviePage() {
  const router = useRouter();
  const params = useParams();
  const movieId = parseInt(params.id as string);
  
  const [movie, setMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchMovie = async () => {
      try {
        setLoading(true);
        const data = await movieService.getMovieById(movieId);
        setMovie(data);
      } catch (error: any) {
        const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch movie';
        toast.error(errorMessage);
        if (error.response?.status === 404) {
          router.push('/movies');
        }
      } finally {
        setLoading(false);
      }
    };

    if (movieId) {
      fetchMovie();
    }
  }, [movieId, router]);

  const handleSubmit = async (data: MovieFormData) => {
    setIsSubmitting(true);
    try {
      await movieService.updateMovie(movieId, data);
      toast.success('Movie updated successfully');
      router.push('/movies');
    } catch (error: any) {
      let errorMessage = 'Failed to update movie';
      
      if (error.response?.data?.errors) {
        // FluentValidation errors format: { "Title": ["Title is required."], ... }
        const validationErrors = error.response.data.errors;
        const errorMessages = Object.entries(validationErrors)
          .map(([field, messages]: [string, any]) => 
            Array.isArray(messages) ? messages.join(', ') : messages
          )
          .join('; ');
        errorMessage = errorMessages || errorMessage;
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast.error(errorMessage);
      throw error; // Re-throw to prevent form from clearing
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto py-8 px-4 max-w-2xl">
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="container mx-auto py-8 px-4 max-w-2xl">
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">Movie not found</p>
          <Button onClick={() => router.push('/movies')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Movies
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-2xl">
      <Button
        variant="ghost"
        onClick={() => router.push('/movies')}
        className="mb-6"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Movies
      </Button>
      <h1 className="text-3xl font-bold mb-6">Edit Movie</h1>
      <MovieForm
        initialData={{
          title: movie.title,
          genre: movie.genre,
          rating: movie.rating,
          posterUrl: movie.posterUrl,
        }}
        onSubmit={handleSubmit}
        submitLabel="Update Movie"
      />
    </div>
  );
}
