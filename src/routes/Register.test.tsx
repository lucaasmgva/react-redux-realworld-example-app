import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, cleanup, waitFor, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router';
import React from 'react';
import Register from './Register';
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

const renderRegister = () => {
  const wrapper = (
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/register']}>
        <Routes>
          <Route path="/register" element={<Register />} />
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

describe('Register', () => {
  it('renders register form with username, email and password fields', () => {
    renderRegister();
    expect(screen.getByPlaceholderText('Username')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Email')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign up' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Have an account?' })).toBeInTheDocument();
  });

  it('successful register calls API with credentials', async () => {
    const fetchMock = createFetchMock();
    setFetchMock(fetchMock);

    const registerSpy = vi.spyOn(agent.Auth, 'register').mockResolvedValue({
      user: testUser,
    });

    renderRegister();

    const usernameInput = screen.getByPlaceholderText('Username');
    const emailInput = screen.getByPlaceholderText('Email');
    const passwordInput = screen.getByPlaceholderText('Password');
    const submitButton = screen.getByRole('button', { name: 'Sign up' });

    fireEvent.change(usernameInput, { target: { value: 'testuser' } });
    fireEvent.change(emailInput, { target: { value: 'test@test.com' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(registerSpy).toHaveBeenCalledWith('testuser', 'test@test.com', 'password123');
    });

    expect(fetchMock.isPending()).toBe(false);
  });

  it('API error (422) displays validation errors', async () => {
    const fetchMock = createFetchMock();
    setFetchMock(fetchMock);

    // Create an error that mimics HttpError structure with field-specific errors
    const httpError = new Error('422 Unprocessable Entity');
    httpError.name = 'HttpError';
    (httpError as unknown as { response: { body: { errors: { email: string[]; username: string[] } } } }).response = {
      body: {
        errors: {
          email: ['has already been taken'],
          username: ['is too short (minimum is 1 character)'],
        },
      },
    };

    const registerSpy = vi.spyOn(agent.Auth, 'register').mockRejectedValue(httpError);

    renderRegister();

    const usernameInput = screen.getByPlaceholderText('Username');
    const emailInput = screen.getByPlaceholderText('Email');
    const passwordInput = screen.getByPlaceholderText('Password');
    const submitButton = screen.getByRole('button', { name: 'Sign up' });

    fireEvent.change(usernameInput, { target: { value: 'a' } });
    fireEvent.change(emailInput, { target: { value: 'existing@test.com' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(registerSpy).toHaveBeenCalled();
    });

    // The errors are rendered by ListErrors component and individual field errors
    await waitFor(() => {
      const elements = screen.getAllByText(/has already been taken/);
      expect(elements.length).toBeGreaterThan(0);
    });
    await waitFor(() => {
      const elements = screen.getAllByText(/is too short/);
      expect(elements.length).toBeGreaterThan(0);
    });
  });
});