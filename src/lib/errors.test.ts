import { describe, it, expect } from 'vitest';
import { apiErrors } from './errors';
import { ResponseValidationError } from './api';

describe('apiErrors', () => {
  it('returns null for non-error values', () => {
    expect(apiErrors(null)).toBeNull();
    expect(apiErrors(undefined)).toBeNull();
    expect(apiErrors('string')).toBeNull();
    expect(apiErrors(42)).toBeNull();
    expect(apiErrors({})).toBeNull();
  });

  it('returns null for error without response.body.errors', () => {
    const error = { response: { body: {} } };
    expect(apiErrors(error)).toBeNull();
  });

  it('returns null for error with response but no body', () => {
    const error = { response: {} };
    expect(apiErrors(error)).toBeNull();
  });

  it('returns errors object from response.body.errors', () => {
    const error = {
      response: {
        body: {
          errors: {
            email: ['Email already taken'],
            password: ['Password too short']
          }
        }
      }
    };
    expect(apiErrors(error)).toEqual({
      email: ['Email already taken'],
      password: ['Password too short']
    });
  });

  it('returns empty errors object when errors is undefined', () => {
    const error = {
      response: {
        body: {}
      }
    };
    expect(apiErrors(error)).toBeNull();
  });

  it('handles errors with empty arrays', () => {
    const error = {
      response: {
        body: {
          errors: {
            email: []
          }
        }
      }
    };
    expect(apiErrors(error)).toEqual({ email: [] });
  });

  it('returns a generic message for invalid success responses', () => {
    expect(apiErrors(new ResponseValidationError('invalid response'))).toEqual({
      error: ['Something went wrong']
    });
  });
});