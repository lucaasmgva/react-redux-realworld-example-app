import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { QueryClient } from '@tanstack/react-query';
import agent, { setUnauthorizedHandler } from '../lib/agent';
import type { User } from '../lib/api-schemas';

interface SessionState {
  appLoaded: boolean;
  currentUser: User | null;
  token: string | null;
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
      agent.setToken(token);
    }
    return { appLoaded: false, currentUser: null, token };
  });

  const setUser = useCallback(
    (user: User) => {
      const nextToken = user.token;
      queryClient.clear();
      window.localStorage.setItem('jwt', nextToken);
      agent.setToken(nextToken);
      setState({ currentUser: user, token: nextToken, appLoaded: true });
    },
    [queryClient]
  );

  const updateUser = useCallback((user: User) => {
    const nextToken = user.token;
    if (nextToken) {
      window.localStorage.setItem('jwt', nextToken);
      agent.setToken(nextToken);
    }
    setState(prev => ({ ...prev, currentUser: user, token: nextToken }));
  }, []);

  const logout = useCallback(() => {
    queryClient.clear();
    window.localStorage.setItem('jwt', '');
    agent.setToken(null);
    setState({ currentUser: null, token: null, appLoaded: true });
  }, [queryClient]);

  useEffect(() => {
    setUnauthorizedHandler((requestToken) => {
      // Somente invalida a sessão se o token da requisição 401 for o token da sessão vigente.
      // Respostas atrasadas de sessões anteriores não deslogam o usuário atual.
      if (requestToken !== state.token) {
        return;
      }
      queryClient.clear();
      window.localStorage.setItem('jwt', '');
      agent.setToken(null);
      setState({ currentUser: null, token: null, appLoaded: true });
    });

    return () => {
      setUnauthorizedHandler(null);
    };
  }, [queryClient, state.token]);

  const handleSessionRestored = useCallback(
    (payload: { user: User }) => {
      setState({ appLoaded: true, currentUser: payload.user, token: state.token });
    },
    [state.token]
  );

  const handleSessionError = useCallback(
    (error: unknown) => {
      // Distinguir HTTP 401 (token inválido/expirado) de falhas transitórias.
      const isUnauthorized =
        error && typeof error === 'object' && 'status' in error && (error as { status?: number }).status === 401;

      if (isUnauthorized) {
        window.localStorage.setItem('jwt', '');
        agent.setToken(null);
        setState({ appLoaded: true, currentUser: null, token: null });
      } else {
        // Falha transitória: manter token, não invalidar sessão automaticamente.
        setState(prev => ({ ...prev, appLoaded: true }));
      }
    },
    []
  );

  useEffect(() => {
    if (!state.token) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setState(prev => ({ ...prev, appLoaded: true }));
      return;
    }

    let cancelled = false;

    agent.Auth.current().then(
      payload => {
        if (!cancelled) {
          handleSessionRestored(payload);
        }
      },
      error => {
        if (cancelled) return;
        handleSessionError(error);
      }
    );

    return () => {
      cancelled = true;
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