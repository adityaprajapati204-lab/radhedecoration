export class ApiError extends Error {
  status: number;
  body: unknown;

  constructor(status: number, body: unknown, message?: string) {
    super(message || `Request failed with status ${status}`);
    this.status = status;
    this.body = body;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers = new Headers(options.headers);
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`/api${path}`, { ...options, headers });
  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!res.ok) {
    const detail =
      typeof data === "object" && data !== null && "detail" in data
        ? String((data as { detail: unknown }).detail)
        : undefined;
    throw new ApiError(res.status, data, detail);
  }
  return data as T;
}

export const apiGet = <T>(path: string, token?: string | null) =>
  request<T>(path, { method: "GET" }, token);

export const apiPost = <T>(path: string, body: unknown, token?: string | null) =>
  request<T>(
    path,
    { method: "POST", body: body instanceof FormData ? body : JSON.stringify(body) },
    token
  );

export const apiPut = <T>(path: string, body: unknown, token?: string | null) =>
  request<T>(path, { method: "PUT", body: JSON.stringify(body) }, token);

export const apiPatch = <T>(path: string, body: unknown, token?: string | null) =>
  request<T>(path, { method: "PATCH", body: JSON.stringify(body) }, token);

export const apiDelete = <T>(path: string, token?: string | null) =>
  request<T>(path, { method: "DELETE" }, token);
