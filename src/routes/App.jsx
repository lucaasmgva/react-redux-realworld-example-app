import Header from '../components/Header';
import React from 'react';
import { Route, Routes, useNavigate } from 'react-router';
import Article from './Article';
import Editor from './Editor';
import Home from './Home';
import Login from './Login';
import Profile from './Profile';
import ProfileFavorites from './ProfileFavorites';
import Register from './Register';
import Settings from './Settings';
import { useSession } from '../hooks/session';

const LoginRoute = () => {
  const navigate = useNavigate();
  return <Login navigate={navigate} />;
};

const RegisterRoute = () => {
  const navigate = useNavigate();
  return <Register navigate={navigate} />;
};

const SettingsRoute = () => {
  const navigate = useNavigate();
  return <Settings navigate={navigate} />;
};

const App = () => {
  const session = useSession();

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
};

export default App;
