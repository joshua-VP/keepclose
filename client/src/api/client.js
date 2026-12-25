export class ApiError extends Error {
  constructor(message, status, fields = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fields = fields;
  }
}

// Tells the app when the server says nobody is logged in, e.g. after expiry.
export const UNAUTHORIZED_EVENT = 'keepclose:unauthorized';

export async function apiRequest(path, { method = 'GET', body } = {}) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Could not reach the server', 0);
  }

  // Some responses, such as a proxy error, have no JSON body.
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401) window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    throw new ApiError(
      data?.error?.message || 'The server is unavailable',
      response.status,
      data?.error?.fields,
    );
  }
  return data;
}
