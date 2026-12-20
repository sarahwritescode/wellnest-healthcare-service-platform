// One small helper for every request to the backend.
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function api<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api/v1${path}`, {
      method: options.method ?? "GET",
      headers: options.body ? { "Content-Type": "application/json" } : undefined,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new ApiError(0, "Cannot reach the server. Check your internet connection.");
  }
  const json = await response.json().catch(() => null);
  if (!response.ok || !json) {
    throw new ApiError(response.status, json?.message ?? "The server is not responding. Please try again.");
  }
  return json.data as T;
}
