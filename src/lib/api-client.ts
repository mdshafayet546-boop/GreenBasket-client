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

    const payloadObj =
      payload && typeof payload === "object" ? (payload as Record<string, unknown>) : null;
    const baseMessage =
      (payloadObj && typeof payloadObj.message === "string" && payloadObj.message) ||
      `Request failed (${res.status})`;

    // Surface actionable validation details when the backend provides them.
    let detailMessage = "";
    const details = payloadObj?.details;
    if (details && typeof details === "object" && !Array.isArray(details)) {
      const issuesValue = (details as Record<string, unknown>).issues;
      if (Array.isArray(issuesValue)) {
        const issues = issuesValue
          .map((issue) => {
            const issueObj = issue && typeof issue === "object" ? (issue as Record<string, unknown>) : null;
            const issuePath = typeof issueObj?.path === "string" ? issueObj.path : "";
            const msg = typeof issueObj?.message === "string" ? issueObj.message : "";
            if (!msg) return null;
            return issuePath ? `${issuePath}: ${msg}` : msg;
          })
          .filter((v): v is string => Boolean(v));
        if (issues.length > 0) {
          detailMessage = issues.slice(0, 3).join("; ");
        }
      }
    } else if (Array.isArray(details)) {
      const msgs = details.filter((d): d is string => typeof d === "string");
      if (msgs.length > 0) detailMessage = msgs.slice(0, 2).join("; ");
    } else if (typeof details === "string") {
      detailMessage = details;
    }

    const message = detailMessage && detailMessage !== baseMessage
      ? `${baseMessage}: ${detailMessage}`
      : baseMessage;

    if (process.env.NODE_ENV !== "production") {
      // Safe diagnostic for local debugging (no cookies/tokens).
      console.warn("[api] Request failed", {
        method: (rest.method || "GET").toString(),
        url,
        status: res.status,
        message,
        details: payloadObj?.details,
      });
    }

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
