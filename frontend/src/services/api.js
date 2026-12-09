import { clearAuthSession, getStoredToken } from '../utils/tokenStorage';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/$/, '');

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export class ApiError extends Error {
  constructor(message, { status = 0, isNetworkError = false, details = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.isNetworkError = isNetworkError;
    this.details = details;
  }
}

/**
 * Parse response payload safely for both JSON and plain-text Spring Boot endpoints.
 * Note: DELETE /products/{id} returns text/plain ("Product deleted successfully").
 */
async function parseResponseBody(response) {
  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get('content-type') || '';
  const text = await response.text();

  if (!text) {
    return null;
  }

  if (contentType.includes('application/json')) {
    try {
      return JSON.parse(text);
    } catch {
      throw new ApiError('Received invalid JSON response from server.', {
        status: response.status,
      });
    }
  }

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

/**
 * Centralized fetch wrapper for all backend API requests.
 * Automatically attaches `Authorization: Bearer <token>` on authenticated requests.
 */
export async function request(endpoint, options = {}) {
  const { auth = true, headers: customHeaders = {}, ...fetchOptions } = options;
  const url = `${API_BASE_URL}${endpoint}`;

  const token = auth ? getStoredToken() : null;
  const headers = {
    Accept: 'application/json, text/plain;q=0.9',
    ...(fetchOptions.body ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...customHeaders,
  };

  let response;
  try {
    response = await fetch(url, {
      ...fetchOptions,
      headers,
    });
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw err;
    }
    throw new ApiError(
      `Unable to reach the backend server at ${API_BASE_URL}. Ensure Spring Boot is running on port 8080.`,
      {
        status: 0,
        isNetworkError: true,
        details: err?.message,
      }
    );
  }

  const data = await parseResponseBody(response);

  if (!response.ok) {
    const serverMessage =
      (typeof data === 'object' && data !== null && (data.message || data.error)) ||
      (typeof data === 'string' && data.trim()) ||
      `Request failed with HTTP status ${response.status}`;

    if (response.status === 401 && auth) {
      clearAuthSession();
      unauthorizedHandler?.(serverMessage);
    }

    throw new ApiError(serverMessage, {
      status: response.status,
      details: data,
    });
  }

  return data;
}

/**
 * Validate that a returned product object contains expected fields.
 */
function normalizeProduct(product) {
  if (!product || typeof product !== 'object' || product.id === undefined) {
    throw new ApiError('Received an invalid product payload from the backend.');
  }

  return {
    id: product.id,
    name: product.name ?? '',
    address: product.address ?? '',
    quantity: Number.isFinite(Number(product.quantity)) ? Number(product.quantity) : 0,
  };
}

/**
 * GET /products
 */
export async function getProducts(signal) {
  const data = await request('/products', { method: 'GET', signal });

  if (!Array.isArray(data)) {
    throw new ApiError('Expected a list of products from GET /products, but received an invalid response.');
  }

  return data.map(normalizeProduct);
}

/**
 * Lookup a single product by ID using GET /products.
 */
export async function getProductById(id, signal) {
  const products = await getProducts(signal);
  const match = products.find((item) => String(item.id) === String(id));

  if (!match) {
    throw new ApiError(`Product with ID #${id} was not found.`, { status: 404 });
  }

  return match;
}

/**
 * POST /products
 * @param {{ name: string, address: string, quantity: number }} payload
 */
export async function createProduct(payload) {
  const body = {
    name: String(payload.name || '').trim(),
    address: String(payload.address || '').trim(),
    quantity: Number.isFinite(Number(payload.quantity)) ? Math.max(0, Math.floor(Number(payload.quantity))) : 0,
  };

  const data = await request('/products', {
    method: 'POST',
    body: JSON.stringify(body),
  });

  return normalizeProduct(data);
}

/**
 * PUT /products/{id}
 * @param {number|string} id
 * @param {{ name: string, address: string }} payload
 */
export async function updateProduct(id, payload) {
  const body = {
    name: String(payload.name || '').trim(),
    address: String(payload.address || '').trim(),
  };

  const data = await request(`/products/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  });

  return normalizeProduct(data);
}

/**
 * DELETE /products/{id}
 * @param {number|string} id
 */
export async function deleteProduct(id) {
  return request(`/products/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

/**
 * PUT /products/{id}/increment
 * @param {number|string} id
 */
export async function incrementProductQuantity(id) {
  const data = await request(`/products/${encodeURIComponent(id)}/increment`, {
    method: 'PUT',
  });

  return normalizeProduct(data);
}

/**
 * PUT /products/{id}/decrement
 * @param {number|string} id
 */
export async function decrementProductQuantity(id) {
  const data = await request(`/products/${encodeURIComponent(id)}/decrement`, {
    method: 'PUT',
  });

  return normalizeProduct(data);
}

export { API_BASE_URL };
