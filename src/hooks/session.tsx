import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { QueryClient } from '@tanstack/react-query';
import agent, { setUnauthorizedHandler, getAuthSnapshot } from '../lib/agent';
import type { User } from '../lib/api-schemas';

interface SessionState {
  appLoaded: boolean;
  currentUser: User | null;
  token: string | null;
  generation: number;
}

interface SessionValue extends SessionState {
  logout: () => void;
  setUser: (user: User) => void;
  updateUser: (user: User) => void;
}

interface SessionProviderProps {
  children: ReactNode;
  queryClient: QueryClient;
}

const SessionContext = createContext<SessionValue | null>(null);

const SessionProvider = ({ children, queryClient }: SessionProviderProps) => {
  const [state, setState] = useState<SessionState>(() => {
    const token = window.localStorage.getItem('jwt') || null;
    if (token) {
      agent.setAuthSnapshot(token, 0);
    }
    return { appLoaded: false, currentUser: null, token, generation: 0 };
  });
  const shouldRestoreSession = useRef(Boolean(state.token));
  const isRestoring = useRef(false);

  const setUser = useCallback(
    (user: User) => {
      const nextToken = user.token;
      const nextGeneration = getAuthSnapshot().generation + 1;
      queryClient.clear();
      window.localStorage.setItem('jwt', nextToken);
      agent.setAuthSnapshot(nextToken, nextGeneration);
      setState({ currentUser: user, token: nextToken, appLoaded: true, generation: nextGeneration });
    },
    [queryClient]
  );

  // Centralizes session invalidation for logout, HTTP 401,
  // and invalid restoration. Ensures JWT, cache, and React state
  // are cleared coherently and idempotently.
  const invalidateSession = useCallback(() => {
    const current = getAuthSnapshot();
    const nextGeneration = current.generation + 1;

    // 1. Invalidate auth snapshot
    agent.setAuthSnapshot(null, nextGeneration);

    // 2. Remove persisted JWT
    window.localStorage.setItem('jwt', '');

    // 3. Clear private data from previous session's cache
    queryClient.clear();

    // 4. Update React state
    setState({ currentUser: null, token: null, appLoaded: true, generation: nextGeneration });
  }, [queryClient]);

  const updateUser = useCallback((user: User) => {
    const nextToken = user.token;
    const nextGeneration = getAuthSnapshot().generation + 1;
    if (nextToken) {
      window.localStorage.setItem('jwt', nextToken);
      agent.setAuthSnapshot(nextToken, nextGeneration);
    }
    setState(prev => ({ ...prev, currentUser: user, token: nextToken, generation: nextGeneration }));
  }, []);

  const logout = useCallback(() => {
    invalidateSession();
  }, [invalidateSession]);

  useEffect(() => {
    setUnauthorizedHandler((context) => {
      if (!context) {
        return;
      }

      // Query the current authoritative snapshot, not a stale render closure
      const currentAuth = getAuthSnapshot();

      // Only invalidate if the 401 request's token and generation match
      // the current session. Delayed responses from previous sessions
      // must not log out the current user.
      if (context.token !== currentAuth.token || context.generation !== currentAuth.generation) {
        return;
      }

      invalidateSession();
    });

    return () => {
      setUnauthorizedHandler(null);
    };
  }, [invalidateSession]);

  const handleSessionRestored = useCallback(
    (payload: { user: User }) => {
      const nextToken = payload.user.token;
      window.localStorage.setItem('jwt', nextToken);
      agent.setAuthSnapshot(nextToken, state.generation);
      setState({ appLoaded: true, currentUser: payload.user, token: nextToken, generation: state.generation });
    },
    [state.generation]
  );

  const handleSessionError = useCallback(
    () => {
      // Session restoration: HTTP 401 invalidation is the exclusive
      // responsibility of the setUnauthorizedHandler, which verifies token
      // and generation. Here we only mark the session as loaded regardless
      // of the outcome.
      setState(prev => ({ ...prev, appLoaded: true }));
    },
    []
  );

  useEffect(() => {
    if (!state.token) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setState(prev => ({ ...prev, appLoaded: true }));
      return;
    }

    if (!shouldRestoreSession.current || isRestoring.current) {
      return;
    }
    isRestoring.current = true;

    const controller = new AbortController();

    agent.Auth.current(controller.signal).then(
      payload => {
        if (!controller.signal.aborted) {
          handleSessionRestored(payload);
        }
        isRestoring.current = false;
        shouldRestoreSession.current = false;
      },
      () => {
        if (controller.signal.aborted) {
          isRestoring.current = false;
          return;
        }
        handleSessionError();
        isRestoring.current = false;
        shouldRestoreSession.current = false;
      }
    );

    return () => {
      controller.abort();
      // Reset synchronously so StrictMode remount can start a new attempt.
      // The rejection handler also resets this, but runs as a microtask;
      // the second effect runs before that microtask in StrictMode.
      isRestoring.current = false;
    };
  }, [state.token, handleSessionRestored, handleSessionError]);

  const value: SessionValue = {
    ...state,
    logout,
    setUser,
    updateUser
  };

  return (
    <SessionContext.Provider value={value}>
      {children}
    </SessionContext.Provider>
  );
};

const useSession = () => {
  const session = useContext(SessionContext);
  if (!session) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return session;
};

export { SessionContext, SessionProvider, useSession };
export type { SessionState, SessionValue };