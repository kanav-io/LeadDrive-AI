const BASE_URL = import.meta.env.VITE_API_URL || '';

/**
 * A wrapper around the native fetch function that:
 * 1. Automatically prepends the Base URL
 * 2. Automatically adds JSON headers (optional, but convenient)
 * 3. Automatically handles authentication tokens (optional, saves you work)
 */
export const apiFetch = async (endpoint, options = {}) => {
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  
  // 1. Create a dynamic headers object
  const headers = {
    ...options.headers,
  };

  // 2. ONLY add JSON content-type if there is a body present
  if (options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const config = {
    ...options,
    headers,
  };

  const response = await fetch(`${BASE_URL}${path}`, config);
  return response;
};