import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, cleanup, waitFor, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router';
import React from 'react';
import Login from './Login';
import agent from '../lib/agent';
import { setToken } from '../lib/api';
import type { User } from '../lib/api-schemas';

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
  bio: null,
  image: null,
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

const renderLogin = () => {
  const wrapper = (
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<div>Home</div>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
  return { ...render(wrapper), queryClient };
};

function setFetchMock(fetchMock: FetchMockReturn) {
  (globalThis.fetch as unknown) = fetchMock.mockFetch as unknown as typeof globalThis.fetch;
}

vi.mock('../hooks/session', () => ({
  useSession: () => ({
    currentUser: null,
    token: null,
    appLoaded: true,
    generation: 0,
    setUser: vi.fn(),
    updateUser: vi.fn(),
    logout: vi.fn(),
    isAuthenticated: false,
  }),
  SessionProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

beforeEach(() => {
  queryClient.clear();
  setToken(null);
  vi.restoreAllMocks();
  globalThis.fetch = originalFetch;
});

afterEach(() => {
  cleanup();
  queryClient.clear();
  setToken(null);
  globalThis.fetch = originalFetch;
});

describe('Login', () => {
  it('renders login form with email and password fields', () => {
    renderLogin();
    expect(screen.getByPlaceholderText('Email')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Need an account?' })).toBeInTheDocument();
  });

  it('successful login calls API with credentials', async () => {
    const fetchMock = createFetchMock();
    setFetchMock(fetchMock);

    const loginSpy = vi.spyOn(agent.Auth, 'login').mockResolvedValue({
      user: testUser,
    });

    renderLogin();

    const emailInput = screen.getByPlaceholderText('Email');
    const passwordInput = screen.getByPlaceholderText('Password');
    const submitButton = screen.getByRole('button', { name: 'Sign in' });

    fireEvent.change(emailInput, { target: { value: 'test@test.com' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(loginSpy).toHaveBeenCalledWith('test@test.com', 'password123');
    });

    expect(fetchMock.isPending()).toBe(false);
  });

  it('API error (422) displays error message', async () => {
    const fetchMock = createFetchMock();
    setFetchMock(fetchMock);

    // Create an error that mimics HttpError structure
    const httpError = new Error('422 Unprocessable Entity');
    httpError.name = 'HttpError';
    (httpError as unknown as { response: { body: { errors: { error: string[] } } } }).response = {
      body: { errors: { error: ['Email or password is invalid'] } },
    };

    const loginSpy = vi.spyOn(agent.Auth, 'login').mockRejectedValue(httpError);

    renderLogin();

    const emailInput = screen.getByPlaceholderText('Email');
    const passwordInput = screen.getByPlaceholderText('Password');
    const submitButton = screen.getByRole('button', { name: 'Sign in' });

    fireEvent.change(emailInput, { target: { value: 'wrong@test.com' } });
    fireEvent.change(passwordInput, { target: { value: 'wrongpass' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(loginSpy).toHaveBeenCalled();
    });

    // The error is rendered by ListErrors component
    await waitFor(() => {
      expect(screen.getByText(/Email or password is invalid/)).toBeInTheDocument();
    });
  });
});