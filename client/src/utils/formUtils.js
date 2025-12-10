/**
 * Standardized error parser for Zod responses.
 * Handles both flat and nested error structures recursively.
 * * @param {Object} errorData - The JSON body from a 400 response
 * @returns {Object} - A flat object map like { "companyDetails.name": "Required", "email": "Invalid" }
 */
export const extractValidationErrors = (errorData) => {
  if (!errorData || !errorData.details) return {};

  const fieldErrors = {};

  // Recursive function to drill down into Zod's nested format
  const traverse = (node, path = '') => {
    // 1. If this node has an error message, save it
    if (node._errors && node._errors.length > 0) {
      // If path is empty, it's a root error (ignore or handle separately if needed)
      if (path) {
        fieldErrors[path] = node._errors[0];
      }
    }

    // 2. Iterate over children keys (ignoring the '_errors' key itself)
    Object.keys(node).forEach((key) => {
      if (key !== '_errors') {
        const nextPath = path ? `${path}.${key}` : key;
        traverse(node[key], nextPath);
      }
    });
  };

  traverse(errorData.details);
  return fieldErrors;
};