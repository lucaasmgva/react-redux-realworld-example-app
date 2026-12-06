import React from 'react';

const PAGE_TITLES: Record<string, string> = {
  '/': 'Conduit',
  '/login': 'Sign In - Conduit',
  '/register': 'Sign Up - Conduit',
  '/editor': 'New Article - Conduit',
  '/settings': 'Settings - Conduit',
};

export const setPageTitle = (path: string) => {
  const title = PAGE_TITLES[path] || 'Article - Conduit';
  document.title = title;
};

export const PageTitle: React.FC<{ path?: string; title?: string }> = ({
  path,
  title: customTitle
}) => {
  const title = customTitle || (path ? PAGE_TITLES[path] || 'Article - Conduit' : 'Conduit');
  document.title = title;
  return null;
};

export default { setPageTitle, PageTitle };