interface GitHubPermissionItem {
  label: string;
  badge: string;
}

interface PreviewRepoItem {
  name: string;
  status: string;
}

export const PREVIEW_MODES = [
  { id: "basic", name: "Basic RAG", icon: "M5 5h14v14H5zM8 9h8M8 12h5M8 15h8" },
  {
    id: "hierarchical",
    name: "Hierarchical",
    icon: "M12 4v5M7 9h10M7 9v4M17 9v4M7 13h10",
  },
  { id: "chat", name: "Repo Chat", icon: "M5 6h14v10H9l-4 3V6Z" },
] as const;

export type PreviewModeId = (typeof PREVIEW_MODES)[number]["id"];

export const LOGIN_GITHUB_PERMISSIONS: GitHubPermissionItem[] = [
  { label: "GitHub OAuth scopes", badge: "repo · read:user" },
  { label: "Choose which repos to index", badge: "On-demand" },
  { label: "Single-user personal workspace", badge: "Private" },
];

export const PREVIEW_REPOSITORIES: PreviewRepoItem[] = [
  { name: "payment-api", status: "Indexed" },
  { name: "notes-web", status: "Indexed" },
  { name: "cli-tool", status: "Not indexed" },
];
