/// <reference types="@testing-library/jest-dom" />
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, waitFor } from '@testing-library/react';
import { QueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { SessionProvider, useSession } from './session';
import type { User } from '../lib/api-schemas';

const user: User = {
  username: 'session-user',
  email: 'session-user@example.com',
  token: 'session-token',
  bio: null,
  image: null,
};

describe('SessionProvider', () => {
  afterEach(() => {
    cleanup();
    window.localStorage.clear();
  });

  it('keeps setUser stable after updating the session', async () => {
    const queryClient = new QueryClient();
    let effectRuns = 0;

    const Consumer = () => {
      const { setUser } = useSession();

      useEffect(() => {
        effectRuns += 1;
        if (effectRuns === 1) {
          setUser(user);
        }
      }, [setUser]);

      return null;
    };

    render(
      <SessionProvider queryClient={queryClient}>
        <Consumer />
      </SessionProvider>,
    );

    await waitFor(() => {
      expect(window.localStorage.getItem('jwt')).toBe(user.token);
    });
    expect(effectRuns).toBe(1);
  });
});