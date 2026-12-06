import Header from './Header';
import React from 'react';
import { Route, Switch, useHistory } from 'react-router-dom';
import Article from '../components/Article';
import Editor from '../components/Editor';
import Home from '../components/Home';
import Login from '../components/Login';
import Profile from '../components/Profile';
import ProfileFavorites from '../components/ProfileFavorites';
import Register from '../components/Register';
import Settings from '../components/Settings';
import { withSession } from '../session';

const withHistory = Component => props => {
  const history = useHistory();
  return <Component {...props} history={history} />;
};

const LoginRoute = withHistory(Login);
const RegisterRoute = withHistory(Register);
const SettingsRoute = withHistory(Settings);

class App extends React.Component {
  render() {
    const session = this.props.session;
    if (session.appLoaded) {
      return (
        <div>
          <Header
            appName="Conduit"
            currentUser={session.currentUser} />
          <Switch>
            <Route exact path="/">
              <Home />
            </Route>
            <Route path="/login">
              <LoginRoute />
            </Route>
            <Route path="/register">
              <RegisterRoute />
            </Route>
            <Route path="/editor/:slug">
              <Editor key="edit" />
            </Route>
            <Route path="/editor">
              <Editor key="new" />
            </Route>
            <Route path="/article/:id">
              <Article />
            </Route>
            <Route path="/settings">
              <SettingsRoute />
            </Route>
            <Route path="/@:username/favorites">
              <ProfileFavorites />
            </Route>
            <Route path="/@:username">
              <Profile />
            </Route>
          </Switch>
        </div>
      );
    }
    return (
      <div>
        <Header
          appName="Conduit"
          currentUser={session.currentUser} />
      </div>
    );
  }
}

export default withSession(App);
