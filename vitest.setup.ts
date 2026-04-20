import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

afterEach(() => {
  cleanup();
});

global.Worker = class Worker {
  constructor() {
    return {
      addEventListener: () => {},
      postMessage: () => {},
      terminate: () => {},
    };
  }
} as unknown as typeof Worker;

Object.defineProperty(global, 'navigator', {
  value: {
    serviceWorker: {
      register: async () => ({
        scope: '/',
        addEventListener: () => {},
        installing: null,
      }),
    },
  },
  writable: true,
});