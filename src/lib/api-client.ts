import { env } from "@/config/env";

type RequestOptions = RequestInit & {
  params?: Record<string, string | number | boolean | undefined | null>;
};

export class ApiError extends Error {
  status: number;
  data: unknown;
  retryAfterSeconds?: number;

  constructor(message: string, status: number, data?: unknown, retryAfterSeconds?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

function buildUrl(path: string, params?: RequestOptions["params"]) {
  const base = env.apiBaseUrl.replace(/\/$/, "");
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`${base}${cleanPath}`);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value === undefined || value === null || value === "") return;
      url.searchParams.set(key, String(value));
    });
  }

  return url.toString();
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { params, headers, ...rest } = options;
  const url = buildUrl(path, params);

  const res = await fetch(url, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...(headers || {}),
    },
    credentials: "include",
    cache: rest.cache ?? "no-store",
  });

  const contentType = res.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const payload = isJson ? await res.json().catch(() => null) : await res.text().catch(() => null);

  if (!res.ok) {
    const retryAfterHeader = res.headers.get("retry-after");
    const retryAfterFromHeader = retryAfterHeader ? Number(retryAfterHeader) : NaN;
    const retryAfterFromBody =
      payload && typeof payload === "object" && "retryAfterSeconds" in payload
        ? Number((payload as { retryAfterSeconds?: unknown }).retryAfterSeconds)
        : NaN;
    const retryAfterSeconds = Number.isFinite(retryAfterFromHeader)
      ? retryAfterFromHeader
      : Number.isFinite(retryAfterFromBody)
        ? retryAfterFromBody
        : undefined;

    const message =
      (payload && typeof payload === "object" && "message" in payload && typeof (payload as { message?: string }).message === "string"
        ? (payload as { message: string }).message
        : null) || `Request failed (${res.status})`;
    throw new ApiError(message, res.status, payload, retryAfterSeconds);
  }

  return payload as T;
}

export const api = {
  get: <T>(path: string, options?: RequestOptions) =>
    request<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, {
      ...options,
      method: "POST",
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, {
      ...options,
      method: "PATCH",
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, {
      ...options,
      method: "PUT",
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
  delete: <T>(path: string, options?: RequestOptions) =>
    request<T>(path, { ...options, method: "DELETE" }),
};
