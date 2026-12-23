export type BotId = "index" | "citation" | "graph" | "trace" | "audit";

export interface GitHubPermissionItem {
  label: string;
  badge: string;
}

export interface PreviewRepoItem {
  name: string;
  status: string;
}

export const GITHUB_PERMISSIONS: GitHubPermissionItem[] = [
  { label: "Read-only repository access", badge: "repo:read" },
  { label: "Select specific repos to index", badge: "Granular" },
  { label: "Zero source code training retention", badge: "Encrypted" },
];
