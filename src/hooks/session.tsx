import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { QueryClient } from '@tanstack/react-query';
import agent, { setUnauthorizedHandler, setAuthSnapshot } from '../lib/agent';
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

  const setUser = useCallback(
    (user: User) => {
      const nextToken = user.token;
      const nextGeneration = state.generation + 1;
      queryClient.clear();
      window.localStorage.setItem('jwt', nextToken);
      agent.setAuthSnapshot(nextToken, nextGeneration);
      setState({ currentUser: user, token: nextToken, appLoaded: true, generation: nextGeneration });
    },
    [queryClient, state.generation]
  );

  const updateUser = useCallback((user: User) => {
    const nextToken = user.token;
    const nextGeneration = state.generation + 1;
    if (nextToken) {
      window.localStorage.setItem('jwt', nextToken);
      agent.setAuthSnapshot(nextToken, nextGeneration);
    }
    setState(prev => ({ ...prev, currentUser: user, token: nextToken, generation: nextGeneration }));
  }, [state.generation]);

  const logout = useCallback(() => {
    const nextGeneration = state.generation + 1;
    queryClient.clear();
    window.localStorage.setItem('jwt', '');
    agent.setAuthSnapshot(null, nextGeneration);
    setState({ currentUser: null, token: null, appLoaded: true, generation: nextGeneration });
  }, [queryClient, state.generation]);

  useEffect(() => {
    setUnauthorizedHandler((context) => {
      if (!context) {
        return;
      }
      if (context.token !== state.token || context.generation !== state.generation) {
        return;
      }
      const nextGeneration = state.generation + 1;
      agent.setAuthSnapshot(null, nextGeneration);
      setState({ currentUser: null, token: null, appLoaded: true, generation: nextGeneration });
    });

    return () => {
      setUnauthorizedHandler(null);
    };
  }, [queryClient, state.token, state.generation]);

  const handleSessionRestored = useCallback(
    (payload: { user: User }) => {
      agent.setAuthSnapshot(payload.user.token, state.generation);
      setState({ appLoaded: true, currentUser: payload.user, token: state.token, generation: state.generation });
    },
    [state.token, state.generation]
  );

  const handleSessionError = useCallback(
    (error: unknown) => {
      // Restauração de sessão: a invalidação por HTTP 401 é de responsabilidade
      // exclusiva do handler setUnauthorizedHandler, que verifica token e geração.
      // Aqui apenas marcamos a sessão como carregada, independentemente do resultado.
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

    const controller = new AbortController();

    agent.Auth.current(controller.signal).then(
      payload => {
        if (!controller.signal.aborted) {
          handleSessionRestored(payload);
        }
      },
      error => {
        if (controller.signal.aborted) return;
        handleSessionError(error);
      }
    );

    return () => {
      controller.abort();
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