export const env = {
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080",
  githubOAuthPath:
    process.env.NEXT_PUBLIC_GITHUB_OAUTH_PATH ?? "/oauth2/authorization/github",
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
} as const;
