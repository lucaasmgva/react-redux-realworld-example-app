import Header from '../components/Header';
import ErrorBoundary from '../components/ErrorBoundary';
import AccessibilityAudit from '../components/AccessibilityAudit';
import React, { Suspense, lazy, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import { PageTitle } from '../lib/title';
import { useSession } from '../hooks/session';

const PAGE_TITLES: Record<string, string> = {
  '/': 'Conduit',
  '/login': 'Sign In - Conduit',
  '/register': 'Sign Up - Conduit',
  '/editor': 'New Article - Conduit',
  '/settings': 'Settings - Conduit',
};

const Home = lazy(() => import('./Home'));
const Article = lazy(() => import('./Article'));
const Editor = lazy(() => import('./Editor'));
const Login = lazy(() => import('./Login'));
const Register = lazy(() => import('./Register'));
const Settings = lazy(() => import('./Settings'));
const Profile = lazy(() => import('./Profile'));
const ProfileFavorites = lazy(() => import('./ProfileFavorites'));

const handleError = (error: Error, errorInfo: React.ErrorInfo) => {
  // eslint-disable-next-line no-console -- Route boundary diagnostics are intentional until an external reporter is configured.
  console.error('[App] ErrorBoundary caught:', error, errorInfo);
};

const LoginRoute = () => {
  return (
    <>
      <PageTitle path="/login" />
      <Login />
    </>
  );
};

const RegisterRoute = () => {
  return (
    <>
      <PageTitle path="/register" />
      <Register />
    </>
  );
};

const SettingsRoute = () => {
  return (
    <>
      <PageTitle path="/settings" />
      <Settings />
    </>
  );
};

const App = () => {
  const session = useSession();
  const location = useLocation();

  useEffect(() => {
    const title = PAGE_TITLES[location.pathname] || 'Article - Conduit';
    document.title = title;
  }, [location.pathname]);

  if (session.appLoaded) {
    return (
      <div>
        <Header
          appName="Conduit"
          currentUser={session.currentUser} />
        <ErrorBoundary onError={handleError}>
          <AccessibilityAudit>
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
          </AccessibilityAudit>
        </ErrorBoundary>
      </div>
    );
  }
  return (
    <div>
      <PageTitle path="/" />
      <Header
        appName="Conduit"
        currentUser={session.currentUser} />
    </div>
  );
};

export default App;
