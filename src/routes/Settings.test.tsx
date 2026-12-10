import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, cleanup, waitFor, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router';
import React from 'react';
import Settings from './Settings';
import agent from '../lib/agent';
import { setToken } from '../lib/api';
import type { User } from '../lib/api-schemas';
import type { SessionValue } from '../hooks/session';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false },
  },
});

const testUser: User = {
  username: 'testuser',
  email: 'test@test.com',
  token: 'test-token',
  bio: 'Test bio',
  image: 'https://example.com/avatar.png',
};

const testSession: SessionValue = {
  currentUser: testUser,
  token: 'test-token',
  appLoaded: true,
  generation: 1,
  setUser: vi.fn(),
  updateUser: vi.fn(),
  logout: vi.fn(),
};

const originalFetch = globalThis.fetch;

function createFetchMock() {
  let pendingResolve: ((response: Response) => void) | null = null;
  let pendingReject: ((error: Error) => void) | null = null;
  const mockFetch = vi.fn((_url: string, _init?: RequestInit) => {
    void _url;
    void _init;
    return new Promise((resolve, reject) => {
      pendingResolve = resolve as (response: Response) => void;
      pendingReject = reject;
    });
  });

  return {
    mockFetch,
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
    isPending: () => pendingResolve !== null,
  };
}

type FetchMockReturn = ReturnType<typeof createFetchMock>;

const renderSettings = (sessionOverride: Partial<SessionValue> = {}) => {
  Object.assign(mockSession, { ...testSession, ...sessionOverride });
  const wrapper = (
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/settings']}>
        <Routes>
          <Route
            path="/settings"
            element={<Settings />}
          />
          <Route path="/" element={<div>Home</div>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
  return { ...render(wrapper), queryClient, session: mockSession };
};

function setFetchMock(fetchMock: FetchMockReturn) {
  (globalThis.fetch as unknown) = fetchMock.mockFetch as unknown as typeof globalThis.fetch;
}

beforeEach(() => {
  queryClient.clear();
  setToken(null);
  vi.restoreAllMocks();
  globalThis.fetch = originalFetch;
  Object.assign(mockSession, { ...testSession });
});

afterEach(() => {
  cleanup();
  queryClient.clear();
  setToken(null);
  globalThis.fetch = originalFetch;
});

describe('Settings', () => {
  it('renders form with current user data prefilled', () => {
    renderSettings({ currentUser: testUser, token: 'test-token', generation: 1 });

    expect(screen.getByPlaceholderText('URL of profile picture')).toHaveValue('https://example.com/avatar.png');
    expect(screen.getByPlaceholderText('Username')).toHaveValue('testuser');
    expect(screen.getByPlaceholderText('Short bio about you')).toHaveValue('Test bio');
    expect(screen.getByPlaceholderText('Email')).toHaveValue('test@test.com');
    expect(screen.getByPlaceholderText('New Password')).toHaveValue('');
    expect(screen.getByRole('button', { name: 'Update Settings' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Or click here to logout.' })).toBeInTheDocument();
  });

  it('successful save calls API with updated data', async () => {
    const fetchMock = createFetchMock();
    setFetchMock(fetchMock);

    const updatedUser = { ...testUser, username: 'updateduser', bio: 'Updated bio' };
    const saveSpy = vi.spyOn(agent.Auth, 'save').mockResolvedValue({ user: updatedUser });

    renderSettings({ currentUser: testUser, token: 'test-token', generation: 1 });

    const usernameInput = screen.getByPlaceholderText('Username');
    const bioInput = screen.getByPlaceholderText('Short bio about you');
    const submitButton = screen.getByRole('button', { name: 'Update Settings' });

    fireEvent.change(usernameInput, { target: { value: 'updateduser' } });
    fireEvent.change(bioInput, { target: { value: 'Updated bio' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(saveSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          username: 'updateduser',
          bio: 'Updated bio',
        })
      );
    });

    expect(fetchMock.isPending()).toBe(false);
  });

  it('API error (422) displays error message', async () => {
    const fetchMock = createFetchMock();
    setFetchMock(fetchMock);

    const httpError = new Error('422 Unprocessable Entity');
    httpError.name = 'HttpError';
    (httpError as unknown as { response: { body: { errors: { email: string[] } } } }).response = {
      body: { errors: { email: ['has already been taken'] } },
    };

    const saveSpy = vi.spyOn(agent.Auth, 'save').mockRejectedValue(httpError);

    renderSettings({ currentUser: testUser, token: 'test-token', generation: 1 });

    const emailInput = screen.getByPlaceholderText('Email');
    const submitButton = screen.getByRole('button', { name: 'Update Settings' });

    fireEvent.change(emailInput, { target: { value: 'taken@test.com' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(saveSpy).toHaveBeenCalled();
    });

    await waitFor(() => {
      expect(screen.getByText(/has already been taken/)).toBeInTheDocument();
    });
  });

  it('logout calls session.logout', () => {
    const { session } = renderSettings({ currentUser: testUser, token: 'test-token', generation: 1 });

    const logoutButton = screen.getByRole('button', { name: 'Or click here to logout.' });
    fireEvent.click(logoutButton);

    expect(session.logout).toHaveBeenCalled();
  });
});

let mockSession: SessionValue = {
  currentUser: null,
  token: null,
  appLoaded: true,
  generation: 0,
  setUser: vi.fn(),
  updateUser: vi.fn(),
  logout: vi.fn(),
};

vi.mock('../hooks/session', () => ({
  useSession: () => mockSession,
  SessionProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));