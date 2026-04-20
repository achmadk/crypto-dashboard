'use client';

import { useEffect, useState } from 'react';

type SWStatus = 'registering' | 'registered' | 'error';

export default function ServiceWorkerRegistration() {
  const [status, setStatus] = useState<SWStatus>('registering');

  useEffect(() => {
    if (!('serviceWorker' in navigator) && process.env.NODE_ENV !== 'production') {
      setStatus('error');
      return;
    }

    navigator.serviceWorker.register('/sw.js')
      .then((registration) => {
        console.log('SW registered:', registration.scope);
        setStatus('registered');

        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                console.log('New content available, refresh to update.');
              }
            });
          }
        });
      })
      .catch((err) => {
        console.error('SW registration failed:', err);
        setStatus('error');
      });
  }, []);

  return null;
}