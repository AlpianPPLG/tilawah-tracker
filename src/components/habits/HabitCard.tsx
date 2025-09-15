'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { CheckCircle, Circle, BookOpen, X } from 'lucide-react';
import { HabitWithStatus } from '@/lib/types';
import { QuranReadingForm } from './QuranReadingForm';
import { cn } from '@/lib/utils';

interface HabitCardProps {
  habit: HabitWithStatus;
  onStatusUpdate: (habitId: string, status: 'COMPLETED' | 'SKIPPED', quranReading?: any) => void;
  disabled?: boolean;
}

export function HabitCard({ habit, onStatusUpdate, disabled = false }: HabitCardProps) {
  const [showQuranDialog, setShowQuranDialog] = useState(false);
  
  const isCompleted = habit.status === 'COMPLETED';
  const isSkipped = habit.status === 'SKIPPED';

  const handleComplete = () => {
    if (habit.type === 'QURAN' && !isCompleted) {
      setShowQuranDialog(true);
    } else {
      onStatusUpdate(habit.id, isCompleted ? 'SKIPPED' : 'COMPLETED');
    }
  };

  const handleSkip = () => {
    onStatusUpdate(habit.id, isSkipped ? 'COMPLETED' : 'SKIPPED');
  };

  const handleQuranSubmit = (quranData: any) => {
    onStatusUpdate(habit.id, 'COMPLETED', quranData);
    setShowQuranDialog(false);
  };

  return (
    <>
      <Card className={cn(
        'transition-all duration-200',
        isCompleted && 'border-green-200 bg-green-50',
        isSkipped && 'border-gray-300 bg-gray-50',
        !disabled && 'hover:shadow-md'
      )}>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center space-x-2">
              {habit.type === 'QURAN' && <BookOpen className="h-5 w-5 text-green-600" />}
              <span>{habit.name}</span>
            </CardTitle>
            <Badge variant={habit.type === 'QURAN' ? 'default' : 'secondary'}>
              {habit.type === 'QURAN' ? 'Quran' : 'General'}
            </Badge>
          </div>
          {habit.description && (
            <p className="text-sm text-gray-600 mt-1">{habit.description}</p>
          )}
        </CardHeader>
        
        <CardContent>
          <div className="flex space-x-2">
            <Button
              variant={isCompleted ? 'default' : 'outline'}
              size="sm"
              onClick={handleComplete}
              disabled={disabled}
              className={cn(
                'flex-1 flex items-center justify-center space-x-2',
                isCompleted && 'bg-green-600 hover:bg-green-700'
              )}
            >
              {isCompleted ? (
                <CheckCircle className="h-4 w-4" />
              ) : (
                <Circle className="h-4 w-4" />
              )}
              <span>{isCompleted ? 'Completed' : 'Complete'}</span>
            </Button>
            
            <Button
              variant={isSkipped ? 'destructive' : 'outline'}
              size="sm"
              onClick={handleSkip}
              disabled={disabled}
              className="flex items-center justify-center space-x-2"
            >
              <X className="h-4 w-4" />
              <span>{isSkipped ? 'Skipped' : 'Skip'}</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Quran Reading Dialog */}
      <Dialog open={showQuranDialog} onOpenChange={setShowQuranDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Record Quran Reading</DialogTitle>
          </DialogHeader>
          <QuranReadingForm
            onSubmit={handleQuranSubmit}
            onCancel={() => setShowQuranDialog(false)}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}