'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { apiCall } from '@/hooks/useApi';

interface Quote { id: number; text: string; source?: string }

export function QuoteCard({ className = '' }: { className?: string }) {
  const [quote, setQuote] = useState<Quote | null>(null);

  const load = async () => {
    try {
      const res = await apiCall('/api/quotes/random');
      const json = await res.json();
      if (json.success) setQuote(json.data);
    } catch {}
  };

  useEffect(() => { load(); }, []);

  return (
    <Card className={className}>
      <CardContent className="p-4">
        {quote ? (
          <div className="space-y-2">
            <div className="text-sm italic">“{quote.text}”</div>
            {quote.source && <div className="text-xs text-muted-foreground">— {quote.source}</div>}
          </div>
        ) : (
          <div className="text-sm text-muted-foreground">Loading quote...</div>
        )}
      </CardContent>
    </Card>
  );
}
