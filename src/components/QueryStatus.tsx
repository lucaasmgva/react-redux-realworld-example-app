import { useRef } from 'react';
import type { UseQueryResult } from '@tanstack/react-query';
import { Link } from 'react-router';
import { HttpError } from '../lib/api';
import { PageTitle } from '../lib/title';

export const isMissing = (error: unknown) => error instanceof HttpError && error.status === 404;

export function NotFound({ resource = 'Page' }: { resource?: 'Page' | 'Article' | 'Profile' }) {
  const message = `${resource} not found`;
  return (
    <main className="container page">
      <PageTitle title={`${message} - Conduit`} />
      <h1>{message}</h1>
      <Link to="/">Back to home</Link>
    </main>
  );
}

interface QueryStatusProps {
  query: UseQueryResult<unknown>;
  resource: string;
}

export function QueryStatus({ query, resource }: QueryStatusProps) {
  const anchor = useRef<HTMLDivElement>(null);
  const retry = () => {
    anchor.current?.focus();
    void query.refetch({ cancelRefetch: false });
  };
  if (query.isPending) return <div ref={anchor} tabIndex={-1}><p role="status">Loading {resource}...</p></div>;
  if (query.isError && query.error.name !== 'AbortError') {
    return (
      <div ref={anchor} tabIndex={-1}>
        <p role="alert">Error loading {resource}.</p>
        {query.data !== undefined && <p>Showing previously loaded data.</p>}
        <button type="button" className="btn btn-sm btn-outline-primary" aria-label={`Try again: ${resource}`}
          disabled={query.isFetching} onClick={retry}>
          Try again
        </button>
      </div>
    );
  }
  return <div ref={anchor} tabIndex={-1}>{query.isFetching && <p role="status">Updating {resource}...</p>}</div>;
}