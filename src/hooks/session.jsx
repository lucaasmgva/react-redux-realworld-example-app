import React, { useContext } from 'react';
import agent from '../lib/agent';

const SessionContext = React.createContext(null);

class SessionProvider extends React.Component {
  constructor(props) {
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

    this.setUser = user => {
      const nextToken = user.token;
      this.props.queryClient.clear();
      window.localStorage.setItem('jwt', nextToken);
      agent.setToken(nextToken);
      this.setState({ currentUser: user, token: nextToken });
    };

    this.updateUser = user => {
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

const withSession = Component => {
  const WithSession = props => (
    <SessionContext.Consumer>
      {session => <Component {...props} session={session} />}
    </SessionContext.Consumer>
  );
  WithSession.displayName = `withSession(${Component.displayName || Component.name || 'Component'})`;
  return WithSession;
};

export { SessionContext, SessionProvider, useSession, withSession };