import type { Citation, Repository } from "@/lib/api";

export type HistoryGroup = "Today" | "Yesterday" | "Previous 7 Days" | "Older";

export const HISTORY_GROUP_ORDER: HistoryGroup[] = [
  "Today",
  "Yesterday",
  "Previous 7 Days",
  "Older",
];

export interface StarterPrompt {
  category: string;
  prompt: string;
}

export function getHistoryGroup(isoDate: string): HistoryGroup {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "Today";

  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  ).getTime();
  const startOfDate = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  ).getTime();

  const diffDays = Math.floor((startOfToday - startOfDate) / 86_400_000);
  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays <= 7) return "Previous 7 Days";
  return "Older";
}

export function formatShortRelativeTime(isoDate: string): string {
  const timestamp = new Date(isoDate).getTime();
  if (Number.isNaN(timestamp)) return "now";

  const diffSeconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSeconds < 60) return "now";
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d`;
  return `${Math.floor(diffDays / 30)}mo`;
}

export function formatCitationKey(citation: Citation): string {
  if (citation.startLine != null && citation.endLine != null) {
    return `${citation.filePath}:${citation.startLine}-${citation.endLine}`;
  }
  if (citation.startLine != null) {
    return `${citation.filePath}:${citation.startLine}`;
  }
  return citation.filePath;
}

export function buildGitHubPermalink(
  repo: Pick<Repository, "htmlUrl" | "fullName" | "defaultBranch">,
  citation: Citation,
): string {
  const baseUrl = repo.htmlUrl
    ? repo.htmlUrl.replace(/\/$/, "")
    : `https://github.com/${repo.fullName}`;
  const ref = citation.commitSha || repo.defaultBranch || "main";
  const lineHash =
    citation.startLine != null
      ? citation.endLine != null && citation.endLine !== citation.startLine
        ? `#L${citation.startLine}-L${citation.endLine}`
        : `#L${citation.startLine}`
      : "";
  return `${baseUrl}/blob/${ref}/${citation.filePath}${lineHash}`;
}

export function getStarterPromptsForRepo(
  repo: Pick<Repository, "name" | "language"> | undefined,
): StarterPrompt[] {
  const name = repo?.name ?? "this repository";
  const lang = (repo?.language ?? "").toLowerCase();

  if (lang === "go") {
    return [
      {
        category: "Architecture overview",
        prompt: `Trace the main request lifecycle and service entrypoints in ${name}`,
      },
      {
        category: "Concurrency & error paths",
        prompt: `How are retries, timeouts, and error propagation handled in ${name}?`,
      },
    ];
  }

  if (lang === "java" || lang === "kotlin") {
    return [
      {
        category: "Request & service flow",
        prompt: `Map the main controllers, services, and persistence layers in ${name}`,
      },
      {
        category: "Auth & security config",
        prompt: `Where are authentication filters and exception handlers configured in ${name}?`,
      },
    ];
  }

  if (lang === "typescript" || lang === "javascript") {
    return [
      {
        category: "Module & state flow",
        prompt: `Walk through the core entrypoints, API clients, and state flow in ${name}`,
      },
      {
        category: "Key boundaries",
        prompt: `Which components and utilities carry the core business logic in ${name}?`,
      },
    ];
  }

  return [
    {
      category: "Architecture overview",
      prompt: `Explain the core modules, entrypoints, and data flow in ${name}`,
    },
    {
      category: "Deep dive",
      prompt: `Where are the most critical error-handling and configuration paths in ${name}?`,
    },
  ];
}

export function highlightCodeTokens(line: string): string {
  const escaped = line
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

  return escaped
    .replace(/(\/\/[^\n]*|#[^\n]*)/g, '<span class="tok-cm">$1</span>')
    .replace(/(&quot;[^&]*?&quot;)/g, '<span class="tok-str">$1</span>')
    .replace(
      /\b(func|return|if|else|const|var|type|struct|error|nil|true|false|int64|string|export|async|function|for|let|try|catch|await|throw|new|message|public|private|class|interface|implements|extends|import|from|def|self|None)\b/g,
      '<span class="tok-kw">$1</span>',
    );
}
