'use client';

import { useState, useEffect } from 'react';
import { MovieFormData } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface MovieFormProps {
  initialData?: MovieFormData;
  onSubmit: (data: MovieFormData) => Promise<void>;
  submitLabel?: string;
}

interface FormErrors {
  title?: string;
  genre?: string;
  rating?: string;
  posterUrl?: string;
}

export function MovieForm({ initialData, onSubmit, submitLabel = 'Save' }: MovieFormProps) {
  const [formData, setFormData] = useState<MovieFormData>({
    title: initialData?.title || '',
    genre: initialData?.genre || '',
    rating: initialData?.rating,
    posterUrl: initialData?.posterUrl || '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title || '',
        genre: initialData.genre || '',
        rating: initialData.rating,
        posterUrl: initialData.posterUrl || '',
      });
    }
  }, [initialData]);

  const validateField = (name: keyof MovieFormData, value: string | number | undefined): string | undefined => {
    switch (name) {
      case 'title':
        if (!value || (typeof value === 'string' && value.trim().length === 0)) {
          return 'Title is required';
        }
        if (typeof value === 'string' && value.length > 200) {
          return 'Title must not exceed 200 characters';
        }
        break;
      case 'genre':
        if (value && typeof value === 'string' && value.length > 50) {
          return 'Genre must not exceed 50 characters';
        }
        break;
      case 'rating':
        if (value !== undefined && value !== null && value !== '') {
          const rating = typeof value === 'string' ? parseInt(value) : value;
          if (isNaN(rating) || rating < 1 || rating > 5) {
            return 'Rating must be between 1 and 5';
          }
        }
        break;
      case 'posterUrl':
        if (value && typeof value === 'string' && value.trim().length > 0) {
          if (value.length > 500) {
            return 'Poster URL must not exceed 500 characters';
          }
          try {
            const url = new URL(value);
            if (url.protocol !== 'http:' && url.protocol !== 'https:') {
              return 'Poster URL must be a valid HTTP or HTTPS URL';
            }
          } catch {
            return 'Poster URL must be a valid URL';
          }
        }
        break;
    }
    return undefined;
  };

  const handleChange = (name: keyof MovieFormData, value: string | number | undefined) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleBlur = (name: keyof MovieFormData) => {
    const value = formData[name];
    const error = validateField(name, value);
    setErrors((prev) => ({ ...prev, [name]: error }));
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    
    Object.keys(formData).forEach((key) => {
      const fieldName = key as keyof MovieFormData;
      const error = validateField(fieldName, formData[fieldName]);
      if (error) {
        newErrors[fieldName] = error;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(formData);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormValid = formData.title.trim().length > 0 && 
    formData.title.length <= 200 &&
    (!formData.genre || formData.genre.length <= 50) &&
    (!formData.rating || (formData.rating >= 1 && formData.rating <= 5)) &&
    (!formData.posterUrl || (() => {
      try {
        if (formData.posterUrl.length > 500) return false;
        const url = new URL(formData.posterUrl);
        return url.protocol === 'http:' || url.protocol === 'https:';
      } catch {
        return false;
      }
    })());

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="title">
          Title <span className="text-destructive">*</span>
        </Label>
        <Input
          id="title"
          value={formData.title}
          onChange={(e) => handleChange('title', e.target.value)}
          onBlur={() => handleBlur('title')}
          aria-invalid={!!errors.title}
          disabled={isSubmitting}
          placeholder="Enter movie title"
        />
        {errors.title && (
          <p className="text-sm text-destructive">{errors.title}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="genre">Genre</Label>
        <Input
          id="genre"
          value={formData.genre || ''}
          onChange={(e) => handleChange('genre', e.target.value || undefined)}
          onBlur={() => handleBlur('genre')}
          aria-invalid={!!errors.genre}
          disabled={isSubmitting}
          placeholder="Enter genre (optional)"
        />
        {errors.genre && (
          <p className="text-sm text-destructive">{errors.genre}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="rating">Rating (1-5)</Label>
        <Input
          id="rating"
          type="number"
          min="1"
          max="5"
          value={formData.rating || ''}
          onChange={(e) => {
            const value = e.target.value === '' ? undefined : parseInt(e.target.value);
            handleChange('rating', value);
          }}
          onBlur={() => handleBlur('rating')}
          aria-invalid={!!errors.rating}
          disabled={isSubmitting}
          placeholder="Enter rating 1-5 (optional)"
        />
        {errors.rating && (
          <p className="text-sm text-destructive">{errors.rating}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="posterUrl">Poster Image URL</Label>
        <Input
          id="posterUrl"
          type="url"
          value={formData.posterUrl || ''}
          onChange={(e) => handleChange('posterUrl', e.target.value || undefined)}
          onBlur={() => handleBlur('posterUrl')}
          aria-invalid={!!errors.posterUrl}
          disabled={isSubmitting}
          placeholder="Enter poster image URL (optional)"
        />
        {errors.posterUrl && (
          <p className="text-sm text-destructive">{errors.posterUrl}</p>
        )}
      </div>

      <div className="flex gap-4">
        <Button
          type="submit"
          disabled={!isFormValid || isSubmitting}
          className="flex-1"
        >
          {isSubmitting ? 'Saving...' : submitLabel}
        </Button>
      </div>
    </form>
  );
}
