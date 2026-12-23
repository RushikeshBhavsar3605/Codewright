interface GitHubPermissionItem {
  label: string;
  badge: string;
}

export const PREVIEW_REPOSITORIES = [
  {
    owner: "alex",
    name: "payment-api",
    status: "Indexed",
    branch: "main",
    fileRef: "gateway/webhook.go",
    question: "How are webhook retries handled in this repo?",
    answer:
      "Webhook retries are guarded by an atomic Redis lock with a 24h TTL before re-enqueueing failed jobs.",
    snippet: {
      lang: "go",
      lines: [
        "ok, err := lock.Acquire(ctx, event.ID, 24*time.Hour)",
        "if !ok || err != nil { return ErrDuplicateEvent }",
      ],
    },
  },
  {
    owner: "alex",
    name: "notes-web",
    status: "Indexed",
    branch: "main",
    fileRef: "src/app/notes/page.tsx",
    question: "How is the notes page organized?",
    answer:
      "The notes route pairs the client editor shell with shared layout primitives and a debounced local storage loader.",
    snippet: {
      lang: "tsx",
      lines: [
        "const { notes, saveDraft } = useNotesStore(activeId);",
        "return <NotesShell notes={notes} onChange={saveDraft} />;",
      ],
    },
  },
  {
    owner: "alex",
    name: "cli-tool",
    status: "Not indexed",
    branch: "main",
    fileRef: null,
    question: "How do I add a command to this project?",
    answer:
      "This repository is not indexed yet. Click Index on your dashboard to enable chat for this repo.",
    snippet: null,
  },
] as const;

export type PreviewRepoName = (typeof PREVIEW_REPOSITORIES)[number]["name"];

export const LOGIN_GITHUB_PERMISSIONS: GitHubPermissionItem[] = [
  { label: "GitHub OAuth scopes", badge: "repo · read:user" },
  { label: "Choose which repos to index", badge: "On-demand" },
  { label: "Single-user personal workspace", badge: "Private" },
];
