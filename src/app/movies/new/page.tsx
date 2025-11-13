'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MovieForm } from '@/components/features/movies/MovieForm';
import { movieService } from '@/services/movieService';
import { MovieFormData } from '@/types';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

export default function NewMoviePage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (data: MovieFormData) => {
    setIsSubmitting(true);
    try {
      await movieService.createMovie(data);
      toast.success('Movie created successfully');
      router.push('/movies');
    } catch (error: any) {
      let errorMessage = 'Failed to create movie';
      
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
      <h1 className="text-3xl font-bold mb-6">Add New Movie</h1>
      <MovieForm onSubmit={handleSubmit} submitLabel="Create Movie" />
    </div>
  );
}
