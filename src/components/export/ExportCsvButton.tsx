'use client';

import React from 'react';
import { Button } from '@/components/ui/button';

export function ExportCsvButton({ className = '' }: { className?: string }) {
  const onDownload = async () => {
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      const res = await fetch('/api/export?format=csv', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        const msg = (json && json.error) || `Failed to export (${res.status})`;
        throw new Error(msg);
      }
      const text = await res.text();
      const blob = new Blob([text], { type: 'text/csv;charset=utf-8' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `tilawah_export_${new Date().toISOString().slice(0,10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (e: any) {
      alert(e.message || 'Failed to export');
    }
  };

  return (
    <Button variant="outline" className={className} onClick={onDownload}>
      Export CSV
    </Button>
  );
}
