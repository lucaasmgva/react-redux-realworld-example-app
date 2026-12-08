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

  // Centraliza a invalidação de sessão para ser usada por logout, HTTP 401
  // e restauração inválida. Garante que JWT, cache e estado React sejam
  // limpos de forma coerente e idempotente.
  const invalidateSession = useCallback(() => {
    const current = getAuthSnapshot();
    const nextGeneration = current.generation + 1;

    // 1. Invalidar snapshot de autenticação
    agent.setAuthSnapshot(null, nextGeneration);

    // 2. Remover JWT persistido
    window.localStorage.setItem('jwt', '');

    // 3. Limpar dados privados do cache da sessão anterior
    queryClient.clear();

    // 4. Atualizar estado React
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

      // Consultar snapshot autoritativo vigente, não closure de render anterior
      const currentAuth = getAuthSnapshot();

      // Somente invalida se token e geração da requisição 401 corresponderem
      // à sessão vigente. Respostas atrasadas de sessões anteriores não
      // deslogam o usuário atual.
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