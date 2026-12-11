import type { Repository } from "@/lib/api";

export type LayoutMode = "smart" | "cards" | "list";
export type VisibilityFilter = "all" | "public" | "private";
export type StatusFilter = "all" | "indexed" | "unindexed";
export type SortOption = "recent" | "name" | "indexed";

export const LAYOUT_STORAGE_KEY = "codeatlas_repo_layout";
export const ALL_OWNERS_KEY = "__all__";

export const LANG_COLORS: Record<string, string> = {
  Go: "#00ADD8",
  TypeScript: "#3178C6",
  JavaScript: "#F7DF1E",
  Java: "#EA8C55",
  Python: "#3572A5",
  Rust: "#DEA584",
  "C++": "#F34B7D",
  C: "#555555",
  Protobuf: "#9366F9",
  MDX: "#F59E0B",
  HCL: "#844FBA",
  Shell: "#89E051",
  HTML: "#E34C26",
  CSS: "#563D7C",
  Kotlin: "#A97BFF",
  Swift: "#F05138",
};

export function getLanguageColor(language: string | null): string {
  if (!language) return "#8E8E93";
  return LANG_COLORS[language] ?? "#8E8E93";
}

export function getRepoChatUrl(
  repo: Pick<Repository, "id" | "fullName">,
): string {
  return `/chat?repo=${encodeURIComponent(repo.id)}`;
}

export function formatRelativeTime(isoDate: string | null): string {
  if (!isoDate) return "Not synced yet";
  const timestamp = new Date(isoDate).getTime();
  if (Number.isNaN(timestamp)) return "Recently";

  const diffSeconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSeconds < 60) return "just now";

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d ago`;

  const diffMonths = Math.floor(diffDays / 30);
  return `${diffMonths}mo ago`;
}

export function getIndexingStageLabel(
  repo: Pick<Repository, "filesProcessed" | "filesTotal">,
): string {
  if (!repo.filesTotal) return "Fetching git tree & parsing AST...";
  if (repo.filesProcessed >= repo.filesTotal) return "Finalizing embeddings...";
  return `Indexing ${repo.filesProcessed.toLocaleString()} / ${repo.filesTotal.toLocaleString()} files...`;
}
