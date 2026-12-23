interface GitHubPermissionItem {
  label: string;
  badge: string;
}

export const PREVIEW_REPOSITORIES = [
  {
    name: "payment-api",
    status: "Indexed",
    branch: "main",
    icon: "M5 5h14v14H5zM8 9h8M8 12h5M8 15h8",
    question: "How are webhook retries handled in this repo?",
    answer:
      "Webhook retries are guarded by a Redis lock in gateway/webhook.go (lines 42–68) with a 24h TTL before retrying failed jobs.",
  },
  {
    name: "notes-web",
    status: "Indexed",
    branch: "main",
    icon: "M12 4v5M7 9h10M7 9v4M17 9v4M7 13h10",
    question: "How is the notes page organized?",
    answer:
      "The notes route combines the page view with shared layout and data-loading helpers.",
  },
  {
    name: "cli-tool",
    status: "Not indexed",
    branch: "main",
    icon: "M5 6h14v10H9l-4 3V6Z",
    question: "How do I add a command to this project?",
    answer:
      "This repository is not indexed yet. Index it to retrieve relevant code context for your question.",
  },
] as const;

export type PreviewRepoName = (typeof PREVIEW_REPOSITORIES)[number]["name"];

export const LOGIN_GITHUB_PERMISSIONS: GitHubPermissionItem[] = [
  { label: "GitHub OAuth scopes", badge: "repo · read:user" },
  { label: "Choose which repos to index", badge: "On-demand" },
  { label: "Single-user personal workspace", badge: "Private" },
];
