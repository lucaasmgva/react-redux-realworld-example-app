import { Component, createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import type { QueryClient } from '@tanstack/react-query';
import agent from '../lib/agent';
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

class SessionProvider extends Component<SessionProviderProps, SessionState> {
  logout: () => void;
  setUser: (user: User) => void;
  updateUser: (user: User) => void;

  constructor(props: SessionProviderProps) {
    super(props);

    const token = window.localStorage.getItem('jwt') || null;
    if (token) {
      agent.setToken(token);
    }

    this.state = {
      appLoaded: false,
      currentUser: null,
      token
    };

    this.setUser = (user: User) => {
      const nextToken = user.token;
      this.props.queryClient.clear();
      window.localStorage.setItem('jwt', nextToken);
      agent.setToken(nextToken);
      this.setState({ currentUser: user, token: nextToken });
    };

    this.updateUser = (user: User) => {
      this.setState({ currentUser: user });
    };

    this.logout = () => {
      this.props.queryClient.clear();
      window.localStorage.setItem('jwt', '');
      agent.setToken(null);
      this.setState({ currentUser: null, token: null });
    };
  }

  componentDidMount() {
    if (!this.state.token) {
      this.setState({ appLoaded: true });
      return;
    }

    agent.Auth.current().then(
      payload => this.setState({ appLoaded: true, currentUser: payload.user }),
      () => {
        window.localStorage.setItem('jwt', '');
        agent.setToken(null);
        this.setState({ appLoaded: true, currentUser: null, token: null });
      }
    );
  }

  render() {
    const value = {
      ...this.state,
      logout: this.logout,
      setUser: this.setUser,
      updateUser: this.updateUser
    };

    return (
      <SessionContext.Provider value={value}>
        {this.props.children}
      </SessionContext.Provider>
    );
  }
}

const useSession = () => {
  const session = useContext(SessionContext);
  if (!session) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return session;
};

export { SessionContext, SessionProvider, useSession };
export type { SessionState, SessionValue };