const BASE_URL = import.meta.env.VITE_API_URL || '';

/**
 * A wrapper around the native fetch function that:
 * 1. Automatically prepends the Base URL
 * 2. Automatically adds JSON headers (optional, but convenient)
 * 3. Automatically handles authentication tokens (optional, saves you work)
 */
export const apiFetch = async (endpoint, options = {}) => {
  // Ensure endpoint starts with '/'
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  
  // Merge default headers with any custom headers you pass
  const defaultHeaders = {
    'Content-Type': 'application/json',
    // If you have a token saved, you can auto-attach it here:
    // 'Authorization': `Bearer ${localStorage.getItem('token')}` 
  };

  const config = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  // The Magic: Prepend the URL automatically
  const response = await fetch(`${BASE_URL}${path}`, config);

  return response;
};