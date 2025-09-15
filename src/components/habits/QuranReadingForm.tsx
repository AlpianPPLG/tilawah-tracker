'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

const quranReadingSchema = z.object({
  startSurah: z.number().min(1).max(114),
  startAyah: z.number().min(1),
  endSurah: z.number().min(1).max(114),
  endAyah: z.number().min(1),
  pagesRead: z.number().min(1).optional(),
  notes: z.string().optional(),
});

type QuranReadingFormData = z.infer<typeof quranReadingSchema>;

interface QuranReadingFormProps {
  onSubmit: (data: QuranReadingFormData) => void;
  onCancel: () => void;
}

export function QuranReadingForm({ onSubmit, onCancel }: QuranReadingFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    watch
  } = useForm<QuranReadingFormData>({
    resolver: zodResolver(quranReadingSchema),
    defaultValues: {
      startSurah: 1,
      startAyah: 1,
      endSurah: 1,
      endAyah: 1,
    }
  });

  const startSurah = watch('startSurah');
  const endSurah = watch('endSurah');

  // Auto-adjust end surah if start surah is greater
  React.useEffect(() => {
    if (startSurah > endSurah) {
      setValue('endSurah', startSurah);
    }
  }, [startSurah, endSurah, setValue]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="startSurah">Start Surah</Label>
          <Input
            id="startSurah"
            type="number"
            min="1"
            max="114"
            {...register('startSurah', { valueAsNumber: true })}
          />
          {errors.startSurah && (
            <p className="text-sm text-red-600 mt-1">{errors.startSurah.message}</p>
          )}
        </div>
        
        <div>
          <Label htmlFor="startAyah">Start Ayah</Label>
          <Input
            id="startAyah"
            type="number"
            min="1"
            {...register('startAyah', { valueAsNumber: true })}
          />
          {errors.startAyah && (
            <p className="text-sm text-red-600 mt-1">{errors.startAyah.message}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="endSurah">End Surah</Label>
          <Input
            id="endSurah"
            type="number"
            min="1"
            max="114"
            {...register('endSurah', { valueAsNumber: true })}
          />
          {errors.endSurah && (
            <p className="text-sm text-red-600 mt-1">{errors.endSurah.message}</p>
          )}
        </div>
        
        <div>
          <Label htmlFor="endAyah">End Ayah</Label>
          <Input
            id="endAyah"
            type="number"
            min="1"
            {...register('endAyah', { valueAsNumber: true })}
          />
          {errors.endAyah && (
            <p className="text-sm text-red-600 mt-1">{errors.endAyah.message}</p>
          )}
        </div>
      </div>

      <div>
        <Label htmlFor="pagesRead">Pages Read (optional)</Label>
        <Input
          id="pagesRead"
          type="number"
          min="1"
          placeholder="Number of pages"
          {...register('pagesRead', { valueAsNumber: true })}
        />
        {errors.pagesRead && (
          <p className="text-sm text-red-600 mt-1">{errors.pagesRead.message}</p>
        )}
      </div>

      <div>
        <Label htmlFor="notes">Notes (optional)</Label>
        <Textarea
          id="notes"
          placeholder="Any reflections or notes about your reading..."
          {...register('notes')}
        />
      </div>

      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : 'Save Reading'}
        </Button>
      </div>
    </form>
  );
}