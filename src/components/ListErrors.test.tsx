/// <reference types="@testing-library/jest-dom" />
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import ListErrors from './ListErrors';

describe('ListErrors', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders null when no errors', () => {
    render(<ListErrors errors={null} />);
    expect(screen.queryByTestId('error-messages')).not.toBeInTheDocument();
  });

  it('renders error messages when errors are provided', () => {
    render(<ListErrors errors={{ email: ['Email already taken'], password: ['Password too short'] }} />);
    const list = screen.getByTestId('error-messages');
    expect(list).toBeInTheDocument();
    expect(screen.getByText('email Email already taken')).toBeInTheDocument();
    expect(screen.getByText('password Password too short')).toBeInTheDocument();
  });

  it('renders empty list for empty errors object', () => {
    render(<ListErrors errors={{}} />);
    const list = screen.getByTestId('error-messages');
    expect(list).toBeInTheDocument();
    expect(list.children).toHaveLength(0);
  });
});