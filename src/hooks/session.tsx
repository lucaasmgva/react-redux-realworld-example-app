import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { QueryClient } from '@tanstack/react-query';
import agent, { setUnauthorizedHandler, setSessionGeneration } from '../lib/agent';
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
      agent.setToken(token);
    }
    return { appLoaded: false, currentUser: null, token, generation: 0 };
  });

  const [sessionGeneration, setSessionGenerationState] = useState(0);

  // Inicializa a geração de sessão no módulo de API para comparar com requisições pendentes.
  useEffect(() => {
    setSessionGeneration(sessionGeneration);
  }, [sessionGeneration]);

  const setUser = useCallback(
    (user: User) => {
      const nextToken = user.token;
      const nextGeneration = state.generation + 1;
      queryClient.clear();
      window.localStorage.setItem('jwt', nextToken);
      agent.setToken(nextToken);
      setSessionGenerationState(nextGeneration);
      setState({ currentUser: user, token: nextToken, appLoaded: true, generation: nextGeneration });
    },
    [queryClient, state.generation]
  );

  const updateUser = useCallback((user: User) => {
    const nextToken = user.token;
    const nextGeneration = state.generation + 1;
    if (nextToken) {
      window.localStorage.setItem('jwt', nextToken);
      agent.setToken(nextToken);
    }
    setSessionGenerationState(nextGeneration);
    setState(prev => ({ ...prev, currentUser: user, token: nextToken, generation: nextGeneration }));
  }, [state.generation]);

  const logout = useCallback(() => {
    const nextGeneration = state.generation + 1;
    queryClient.clear();
    window.localStorage.setItem('jwt', '');
    agent.setToken(null);
    setSessionGenerationState(nextGeneration);
    setState({ currentUser: null, token: null, appLoaded: true, generation: nextGeneration });
  }, [queryClient, state.generation]);

  useEffect(() => {
    setUnauthorizedHandler((context) => {
      // Somente invalida a sessão se o token e a geração da requisição 401
      // corresponderem à sessão vigente. Respostas atrasadas de sessões
      // anteriores não deslogam o usuário atual.
      if (!context) {
        return;
      }
      if (context.token !== state.token || context.generation !== state.generation) {
        return;
      }
      const nextGeneration = state.generation + 1;
      setSessionGenerationState(nextGeneration);
      queryClient.clear();
      window.localStorage.setItem('jwt', '');
      agent.setToken(null);
      setState({ currentUser: null, token: null, appLoaded: true, generation: nextGeneration });
    });

    return () => {
      setUnauthorizedHandler(null);
    };
  }, [queryClient, state.token, state.generation]);

  const handleSessionRestored = useCallback(
    (payload: { user: User }) => {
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