const apiErrors = error =>
  error && error.response && error.response.body ? error.response.body.errors : null;

export { apiErrors };