import ReactDOM from 'react-dom';
import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { BrowserRouter, Route, Switch } from 'react-router-dom';

import App from './components/App';
import { SessionProvider } from './session';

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

ReactDOM.render((
  <QueryClientProvider client={queryClient}>
    <SessionProvider queryClient={queryClient}>
      <BrowserRouter>
        <Switch>
          <Route path="/" component={App} />
        </Switch>
      </BrowserRouter>
    </SessionProvider>
  </QueryClientProvider>

), document.getElementById('root'));
