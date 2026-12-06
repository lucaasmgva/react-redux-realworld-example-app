import Header from './Header';
import React from 'react';
import { Route, Routes, useNavigate } from 'react-router-dom';
import Article from '../components/Article';
import Editor from '../components/Editor';
import Home from '../components/Home';
import Login from '../components/Login';
import Profile from '../components/Profile';
import ProfileFavorites from '../components/ProfileFavorites';
import Register from '../components/Register';
import Settings from '../components/Settings';
import { withSession } from '../session';

const withNavigate = Component => props => {
  const navigate = useNavigate();
  return <Component {...props} navigate={navigate} />;
};

const LoginRoute = withNavigate(Login);
const RegisterRoute = withNavigate(Register);
const SettingsRoute = withNavigate(Settings);

class App extends React.Component {
  render() {
    const session = this.props.session;
    if (session.appLoaded) {
      return (
        <div>
          <Header
            appName="Conduit"
            currentUser={session.currentUser} />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<LoginRoute />} />
            <Route path="/register" element={<RegisterRoute />} />
            <Route path="/editor/:slug" element={<Editor key="edit" />} />
            <Route path="/editor" element={<Editor key="new" />} />
            <Route path="/article/:id" element={<Article />} />
            <Route path="/settings" element={<SettingsRoute />} />
            <Route
              path="/:profileHandle/favorites"
              element={<ProfileFavorites />} />
            <Route path="/:profileHandle" element={<Profile />} />
          </Routes>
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
