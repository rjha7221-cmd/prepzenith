'use client';

import { useEffect } from 'react';
import { warmupBackend } from '@/services/api';

export default function PwaRegistry() {
  useEffect(() => {
    // Pre-warm backend server immediately on app visit to prevent cold-start login delays
    warmupBackend();

    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .catch((err) => {
          console.warn('Service worker registration failed:', err);
        });
    }
  }, []);

  return null;
}
