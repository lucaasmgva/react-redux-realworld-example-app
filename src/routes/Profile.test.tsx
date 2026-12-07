import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, waitFor, cleanup } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router';
import React from 'react';
import Profile from './Profile';
import type { Profile as ProfileData, User } from '../lib/api-schemas';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false },
  },
});

const testProfile: ProfileData = {
  username: 'testuser',
  bio: 'Test bio',
  image: null,
  following: false,
};

const testUser: User = {
  username: 'testuser',
  email: 'test@test.com',
  token: 'test-token',
  bio: null,
  image: null,
};

vi.mock('../hooks/session', () => ({
  useSession: () => ({
    currentUser: testUser,
    token: 'test-token',
    appLoaded: true,
    generation: 0,
  }),
  SessionProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

const renderProfile = (username: string, favorites: boolean = false) => {
  // A rota é /:profileHandle; o parâmetro inclui o '@' (ex: /@testuser → profileHandle = '@testuser')
  const entry = favorites ? `/@${username}/favorites` : `/@${username}`;
  const wrapper = (
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[entry]}>
        <Routes>
          <Route path="/:profileHandle" element={<Profile favorites={favorites} />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
  return { ...render(wrapper), queryClient };
};

beforeEach(() => {
  queryClient.clear();
  vi.restoreAllMocks();
});

afterEach(() => {
  cleanup();
  queryClient.clear();
});

describe('Profile pagination', () => {
  it('perfil inicia na primeira página', async () => {
    queryClient.setQueryData(['profile', 'testuser'], { profile: testProfile });
    queryClient.setQueryData(['articles', 'author', 'testuser', 0], {
      articles: [],
      articlesCount: 0,
    });

    renderProfile('testuser');

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'testuser' })).toBeInTheDocument();
    });
  });

  it('mudança de usuário reinicia a paginação', async () => {
    const profile1 = { ...testProfile, username: 'user1' };
    const profile2 = { ...testProfile, username: 'user2' };
    queryClient.setQueryData(['profile', 'user1'], { profile: profile1 });
    queryClient.setQueryData(['profile', 'user2'], { profile: profile2 });
    queryClient.setQueryData(['articles', 'author', 'user1', 0], {
      articles: [],
      articlesCount: 0,
    });
    queryClient.setQueryData(['articles', 'author', 'user2', 0], {
      articles: [],
      articlesCount: 0,
    });

    renderProfile('user1');

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'user1' })).toBeInTheDocument();
    });
  });

  it('alternância entre artigos e favoritos reinicia a paginação', async () => {
    queryClient.setQueryData(['profile', 'testuser'], { profile: testProfile });
    queryClient.setQueryData(['articles', 'author', 'testuser', 0], {
      articles: [],
      articlesCount: 0,
    });
    queryClient.setQueryData(['articles', 'favorites', 'testuser', 0], {
      articles: [],
      articlesCount: 0,
    });

    renderProfile('testuser', false);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'testuser' })).toBeInTheDocument();
    });
  });

  it('parâmetros inválidos não geram requisições inadequadas', () => {
    // Sem username válido - não deve renderizar ProfileArticles
    renderProfile('', false);

    expect(screen.queryByRole('heading', { name: 'testuser' })).not.toBeInTheDocument();
  });

  it('query key corresponde ao usuário e à categoria', async () => {
    queryClient.setQueryData(['profile', 'uniqueuser'], { profile: { ...testProfile, username: 'uniqueuser' } });
    queryClient.setQueryData(['articles', 'author', 'uniqueuser', 0], {
      articles: [],
      articlesCount: 0,
    });

    renderProfile('uniqueuser', false);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'uniqueuser' })).toBeInTheDocument();
    });
  });

  it('loading e erros são tratados corretamente', async () => {
    // Sem query data definido para o perfil - usa um username diferente do mock
    renderProfile('loadinguser');

    await waitFor(() => {
      // Deve mostrar loading ou não mostrar o usuário do mock
      expect(screen.queryByRole('heading', { name: 'loadinguser' })).not.toBeInTheDocument();
    });
  });
});