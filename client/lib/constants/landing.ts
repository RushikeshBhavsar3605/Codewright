export interface CodeCitation {
  cite: string;
  file: string;
  sha: string;
  code: string;
}

export type MessagePart = string | CodeCitation;

export interface PipelineStage {
  id: string;
  step: string;
  label: string;
  eyebrow?: string;
  title: string;
  description: string;
}

export const PIPELINE_STAGES: PipelineStage[] = [
  {
    id: "connect",
    step: "01",
    label: "Connect GitHub",
    title: "Grant scoped read-only access in one click",
    description:
      "Connect your GitHub account and select the public or private repositories you want to work with.",
  },
  {
    id: "index",
    step: "02",
    label: "Select & Index",
    title: "Index a repository once",
    description:
      "Select a repository and index it on demand, then chat normally while retrieval runs internally.",
  },
  {
    id: "rag-pipeline",
    step: "03",
    label: "RAG Pipeline",
    eyebrow: "INTERNAL RAG",
    title: "Multi-level repository indexing & retrieval",
    description:
      "Basic and Hierarchical RAG run automatically behind the scenes, building layered repository, folder, file, and code-chunk context with no mode switching required.",
  },
  {
    id: "chat",
    step: "04",
    label: "Cited Chat",
    title: "Ask repository questions with grounded file references",
    description:
      "Chat in the browser and jump to the relevant file and line range for every retrieved code context.",
  },
];

export interface SandboxRepo {
  name: string;
  lang: string;
  files: number;
  initialIndexed: boolean;
}

export const SANDBOX_REPOS: SandboxRepo[] = [
  { name: "payment-api", lang: "Go", files: 142, initialIndexed: true },
  { name: "notes-web", lang: "TypeScript", files: 312, initialIndexed: true },
  { name: "cli-tool", lang: "Go", files: 94, initialIndexed: false },
  { name: "docs-site", lang: "TypeScript", files: 68, initialIndexed: false },
];

export interface CaseStudyItem {
  category: string;
  title: string;
  description: string;
  beforeText: string;
  afterText: string;
  listHeader: string;
  rows: { label: string; badge: string; highlight?: boolean }[];
  calloutName: string;
  calloutText: string;
}

export const CASE_STUDIES: CaseStudyItem[] = [
  {
    category: "Exploring New Repos",
    title: "Understand unfamiliar repos on day one.",
    description:
      "Individual developers and students can locate entry points and understand repository structure without long folder walks.",
    beforeText: "Hours clicking through folders to locate entry points.",
    afterText: "Clear overview in minutes.",
    listHeader: "New repository walkthrough",
    rows: [
      { label: "Where request handling starts", badge: "Cited" },
      { label: "How JWT authentication works", badge: "Cited" },
      { label: "Which files configure retries", badge: "Cited" },
    ],
    calloutName: "Repo Overview",
    calloutText: "Repository, folder, and file summaries provide the overview.",
  },
  {
    category: "Debugging & Tracing",
    title: "Follow tricky logic in a single thread.",
    description:
      "Keep a focused conversation while retrieving the exact source chunks behind settlement and retry behavior.",
    beforeText: "Jumping across dozens of tabs with Ctrl+F.",
    afterText: "One focused chat thread.",
    listHeader: "Context trace · POST /v2/settle",
    rows: [
      { label: "handlers/settle.go · request flow", badge: "Matched" },
      { label: "store/retry.go · retry limits", badge: "Matched" },
      {
        label: "config/queue.go · queue settings",
        badge: "Context",
        highlight: true,
      },
    ],
    calloutName: "Code Lookup",
    calloutText: "Relevant code chunks are grouped in the same chat thread.",
  },
  {
    category: "Architecture & Refactors",
    title: "Understand how modules connect before editing.",
    description:
      "Review directory summaries and matched chunks before changing shared state, configuration, or module boundaries.",
    beforeText: "Guessing which files share state or config.",
    afterText: "Mapped context before you refactor.",
    listHeader: "Repository context",
    rows: [
      { label: "Directory Summary", badge: "Architecture" },
      { label: "Matched Chunks", badge: "Relevant" },
      { label: "Key Files", badge: "Referenced" },
    ],
    calloutName: "Context Mapping",
    calloutText: "Explore the repository overview before diving into files.",
  },
];

export const FOOTER_COLUMNS = [
  {
    heading: "Product",
    links: [
      "Overview",
      "Repo Indexing",
      "RAG Retrieval",
      "Repo Dashboard",
      "Cited Chat",
    ],
  },
  {
    heading: "Use Cases",
    links: [
      "New Repos",
      "Debugging",
      "Code Reading",
      "Architecture",
      "Open Source",
      "Side Projects",
    ],
  },
  {
    heading: "Developers",
    links: ["Documentation", "Changelog", "Status"],
  },
  {
    heading: "Security",
    links: ["GitHub Scopes", "Read-Only Access", "Privacy Policy"],
  },
  {
    heading: "Company",
    links: ["About Codewright", "Blog", "Contact"],
  },
];
