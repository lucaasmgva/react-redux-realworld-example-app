import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { BrowserRouter } from 'react-router';

import App from './routes/App';
import { SessionProvider } from './hooks/session';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false
    },
    mutations: {
      retry: false
    }
  }
});

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Unable to mount app: #root element not found');
}

const root = createRoot(rootElement, {
  onCaughtError: (error, errorInfo) => {
    // eslint-disable-next-line no-console -- React root diagnostics are intentional until an external reporter is configured.
    console.error('[React 19] Error caught by ErrorBoundary:', error, errorInfo);
  },
  onUncaughtError: (error, errorInfo) => {
    // eslint-disable-next-line no-console -- Uncaught root errors must remain observable in production diagnostics.
    console.error('[React 19] Uncaught error:', error, errorInfo);
  }
});

root.render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <SessionProvider queryClient={queryClient}>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </SessionProvider>
    </QueryClientProvider>
  </StrictMode>
);
