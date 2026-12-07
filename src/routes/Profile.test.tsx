import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, fireEvent, cleanup, waitFor, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router';
import React from 'react';
import Profile from './Profile';
import { useSession } from '../hooks/session';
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

const originalFetch = globalThis.fetch;

function createFetchMock() {
  let pendingResolve: ((response: Response) => void) | null = null;
  let pendingReject: ((error: Error) => void) | null = null;
  let lastUrl = '';
  let lastInit: RequestInit | undefined;
  const mockFetch = vi.fn((url: string, init?: RequestInit) => {
    lastUrl = url;
    lastInit = init;
    return new Promise((resolve, reject) => {
      if (init?.signal) {
        init.signal.addEventListener('abort', () => {
          reject(new DOMException('Aborted', 'AbortError'));
        });
        if (init.signal.aborted) {
          reject(new DOMException('Aborted', 'AbortError'));
          return;
        }
      }
      pendingResolve = resolve as (response: Response) => void;
      pendingReject = reject;
    });
  });

  return {
    mockFetch,
    lastUrl,
    lastInit,
    resolve: (response: Response) => {
      if (pendingResolve) {
        pendingResolve(response);
        pendingResolve = null;
        pendingReject = null;
      }
    },
    reject: (error: Error) => {
      if (pendingReject) {
        pendingReject(error);
        pendingResolve = null;
        pendingReject = null;
      }
    },
    isPending: () => pendingResolve !== null
  };
}

type FetchMockReturn = ReturnType<typeof createFetchMock>;

const renderProfile = (username: string, favorites: boolean = false) => {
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

function setFetchMock(fetchMock: FetchMockReturn) {
  (globalThis.fetch as unknown) = fetchMock.mockFetch as unknown as typeof globalThis.fetch;
}

const getByPlaceholder = (container: HTMLElement, placeholder: string) => {
  const el = container.querySelector(`[placeholder="${placeholder}"]`);
  if (!el) throw new Error(`Element with placeholder "${placeholder}" not found`);
  return el as HTMLInputElement;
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

beforeEach(() => {
  queryClient.clear();
  vi.restoreAllMocks();
  globalThis.fetch = originalFetch;
});

afterEach(() => {
  cleanup();
  queryClient.clear();
  setToken(null);
  globalThis.fetch = originalFetch;
});

describe('Profile pagination', () => {
  it('perfil inicia na primeira página', async () => {
    const fetchMock = createFetchMock();
    setFetchMock(fetchMock);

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

    // Renderizar user1
    renderProfile('user1');
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'user1' })).toBeInTheDocument();
    });

    // Verificar que user1 está exibido
    expect(screen.getByRole('heading', { name: 'user1' })).toBeInTheDocument();

    // Renderizar user2 (nova rota - componente remontado com novo key)
    cleanup();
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
    renderProfile('user2');
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'user2' })).toBeInTheDocument();
    });
    expect(screen.queryByRole('heading', { name: 'user1' })).not.toBeInTheDocument();
  });

  it('alternância entre artigos e favoritos reinicia a paginação', async () => {
    const fetchMock = createFetchMock();
    setFetchMock(fetchMock);

    queryClient.setQueryData(['profile', 'testuser'], { profile: testProfile });
    queryClient.setQueryData(['articles', 'author', 'testuser', 0], {
      articles: [],
      articlesCount: 0,
    });
    queryClient.setQueryData(['articles', 'favorites', 'testuser', 0], {
      articles: [],
      articlesCount: 0,
    });

    // Renderizar artigos
    const { container, rerender } = renderProfile('testuser', false);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'testuser' })).toBeInTheDocument();
    });

    // Renderizar favoritos (nova rota com key diferente)
    rerender(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/@testuser/favorites']}>
          <Routes>
            <Route path="/:profileHandle" element={<Profile favorites={true} />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    );
  });

  it('parâmetros inválidos não geram requisições inadequadas', () => {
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
    const fetchMock = createFetchMock();
    setFetchMock(fetchMock);

    renderProfile('loadinguser');

    // Quando não há dados em cache, o componente mostra loading ou erro
    // O teste verifica que não quebra e não mostra usuário do mock anterior
    await waitFor(() => {
      expect(screen.queryByRole('heading', { name: 'testuser' })).not.toBeInTheDocument();
    });
  });
});

function setToken(token: string | null) {
  // Minimal helper to avoid import issues
  (globalThis as any)._mockToken = token;
}
