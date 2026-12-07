import { ResponseValidationError } from './api';

interface HttpErrorBody {
  errors?: Record<string, string[]>;
}

const apiErrors = (error: unknown): HttpErrorBody['errors'] | null => {
  if (error instanceof ResponseValidationError) {
    return { error: ['Something went wrong'] };
  }

  if (
    error &&
    typeof error === 'object' &&
    'response' in error &&
    error.response !== null &&
    typeof error.response === 'object' &&
    'body' in error.response &&
    error.response.body !== null &&
    typeof error.response.body === 'object' &&
    'errors' in error.response.body
  ) {
    return (error.response.body as HttpErrorBody).errors;
  }
  return null;
};

export { apiErrors };
export type { HttpErrorBody };