export const queryKeys = {
  auth: {
    all: ["auth"] as const,
    me: () => [...queryKeys.auth.all, "me"] as const,
  },
  repos: {
    all: ["repos"] as const,
    list: () => [...queryKeys.repos.all, "list"] as const,
    detail: (id: string) => [...queryKeys.repos.all, "detail", id] as const,
    status: (id: string) => [...queryKeys.repos.all, "status", id] as const,
    files: (id: string) => [...queryKeys.repos.all, "files", id] as const,
    fileSnippet: (
      id: string,
      filePath: string,
      startLine: number | null,
      endLine: number | null,
    ) =>
      [
        ...queryKeys.repos.all,
        "snippet",
        id,
        filePath,
        startLine,
        endLine,
      ] as const,
  },
  chat: {
    all: ["chat"] as const,
    allSessions: () => [...queryKeys.chat.all, "sessions", "all"] as const,
    sessions: (repositoryId: string) =>
      [...queryKeys.chat.all, "sessions", repositoryId] as const,
    messages: (sessionId: string) =>
      [...queryKeys.chat.all, "messages", sessionId] as const,
  },
};
