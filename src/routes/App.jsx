import Header from '../components/Header';
import ErrorBoundary from '../components/ErrorBoundary';
import React, { Suspense, lazy, useEffect } from 'react';
import { Route, Routes, useNavigate, useLocation } from 'react-router';
import { setPageTitle } from '../lib/title';
import { useSession } from '../hooks/session';

const Home = lazy(() => import('./Home'));
const Article = lazy(() => import('./Article'));
const Editor = lazy(() => import('./Editor'));
const Login = lazy(() => import('./Login'));
const Register = lazy(() => import('./Register'));
const Settings = lazy(() => import('./Settings'));
const Profile = lazy(() => import('./Profile'));
const ProfileFavorites = lazy(() => import('./ProfileFavorites'));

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
  const location = useLocation();

  useEffect(() => {
    setPageTitle(location.pathname);
  }, [location.pathname]);

  if (session.appLoaded) {
    return (
      <div>
        <Header
          appName="Conduit"
          currentUser={session.currentUser} />
        <ErrorBoundary>
          <Suspense fallback={<div>Loading...</div>}>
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
          </Suspense>
        </ErrorBoundary>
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
