export const env = {
  appName: process.env.NEXT_PUBLIC_APP_NAME || "GreenBasket",
  appUrl: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  apiBaseUrl:
    process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000/api/v1",
  authBaseUrl:
    process.env.NEXT_PUBLIC_AUTH_BASE_URL || "http://localhost:5000",
  googleClientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "",
} as const;

export type AppEnv = typeof env;
