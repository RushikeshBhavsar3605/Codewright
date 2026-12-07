import type { AllBotId } from "@/components/brand/bot-mascot";

export interface CodeCitation {
  cite: string;
  file: string;
  sha: string;
  code: string;
}

export type MessagePart = string | CodeCitation;

export interface WorkspaceBotConfig {
  id: AllBotId;
  name: string;
  preview: string;
  featured?: boolean;
  timestamp: string;
  openingMsg: MessagePart[];
  userReply: string;
  followUpMsg: MessagePart[];
  checklist: string[];
  approvalRepo: string;
  approvalSummary: string;
  approvalFiles: number;
}

export const WORKSPACE_BOTS: WorkspaceBotConfig[] = [
  {
    id: "index",
    name: "Index Bot",
    preview: "Indexed 142 files on main",
    featured: true,
    timestamp: "Friday 7:48 AM",
    openingMsg: [
      "Morning! Heads up on the ",
      {
        cite: "@acme/billing-core",
        file: "billing-core/webhooks/stripe.go:42-68",
        sha: "8f3a1c2",
        code: [
          "42 | func HandleInvoiceWebhook(ctx context.Context, r *http.Request) error {",
          "43 |   evt, err := webhook.ConstructEvent(r.Body, sig, secret)",
          "44 |   if err := store.AcquireIdempotencyLock(ctx, evt.ID); err != nil {",
          "45 |     return ErrDuplicateEvent // Deduplicates Stripe retries (24h TTL)",
          "46 |   }",
          "47 | }",
        ].join("\n"),
      },
      " push. Retry TTL changed from 12h to 24h, but api-gateway and docs still reference 12h.",
    ],
    userReply: "good catch. did billing-core keep the redis lock atomic?",
    followUpMsg: [
      "Yes — SET NX EX is preserved in ",
      {
        cite: "@store/redis_lock.go:18-31",
        file: "billing-core/store/redis_lock.go:18-31",
        sha: "8f3a1c2",
        code: [
          "18 | func (s *RedisStore) AcquireIdempotencyLock(ctx context.Context, id string) error {",
          '19 |   ok, err := s.client.SetNX(ctx, "idem:"+id, "1", 24*time.Hour).Result()',
          "20 |   if !ok { return ErrDuplicateEvent }",
          "21 |   return err",
          "22 | }",
        ].join("\n"),
      },
      ". I re-indexed the AST graph and updated the symbol map.",
    ],
    checklist: [
      "acme/billing-core → 142 files AST-indexed in 1.4s",
      "Cross-repo callers → 3 downstream handlers verified",
    ],
    approvalRepo: "acme/event-pipeline",
    approvalSummary:
      "New branch pushed with 64 files. Index now for cross-repo chat?",
    approvalFiles: 64,
  },
  {
    id: "citation",
    name: "Citation Bot",
    preview: "Pinned 4 JWT auth citations",
    featured: true,
    timestamp: "Friday 8:14 AM",
    openingMsg: [
      "Answered the security team's question on EdDSA rotation with commit-pinned proof from ",
      {
        cite: "@auth/jwt_rotate.go:19-38",
        file: "auth-service/auth/jwt_rotate.go:19-38",
        sha: "e4a110b",
        code: [
          "19 | func VerifyAndRotate(ctx context.Context, raw string) (*TokenPair, error) {",
          "20 |   claims, err := jwt.ParseEdDSA(raw, keyRing.ActiveSet())",
          "21 |   if err != nil || revokedBloom.Contains(ctx, claims.JTI) {",
          "22 |     return nil, ErrTokenRevoked",
          "23 |   }",
          "24 |   return keyRing.MintPair(ctx, claims.Subject)",
          "25 | }",
        ].join("\n"),
      },
      ".",
    ],
    userReply: "does it revoke the old jti before returning the new pair?",
    followUpMsg: [
      "Confirmed. Synchronous bloom-filter write runs at ",
      {
        cite: "@auth/revocation.go:54-62",
        file: "auth-service/auth/revocation.go:54-62",
        sha: "e4a110b",
        code: [
          "54 | if err := revokedBloom.Add(ctx, claims.JTI, ttl); err != nil {",
          '55 |   return nil, fmt.Errorf("revoke jti: %w", err)',
          "56 | }",
        ].join("\n"),
      },
      " with zero async window.",
    ],
    checklist: [
      "EdDSA verification → anchored to commit @e4a110b",
      "JTI revocation → 0 race conditions detected",
    ],
    approvalRepo: "acme/auth-edge-worker",
    approvalSummary:
      "Detected new edge middleware repo. Index to include in auth citations?",
    approvalFiles: 38,
  },
  {
    id: "graph",
    name: "Graph Bot",
    preview: "Mapped 4 gRPC callers",
    featured: true,
    timestamp: "Friday 9:05 AM",
    openingMsg: [
      "Traced impact of renaming amount_cents in ",
      {
        cite: "@proto/billing.proto:18-29",
        file: "contracts/proto/billing.proto:18-29",
        sha: "c92d41a",
        code: [
          "18 | message SettlementRequest {",
          "19 |   string event_id = 1;",
          "20 |   int64 amount_cents = 2; // Referenced by 4 downstream services",
          "21 |   string currency_iso = 3;",
          "22 | }",
        ].join("\n"),
      },
      ". Four downstream services deserialize field #2.",
    ],
    userReply: "which service will fail first if we drop it?",
    followUpMsg: [
      "Ledger reconciliation reads it directly in ",
      {
        cite: "@ledger/settle.go:88-96",
        file: "ledger-worker/ledger/settle.go:88-96",
        sha: "c92d41a",
        code: [
          "88 | func PostJournalEntry(req *pb.SettlementRequest) error {",
          "89 |   if req.GetAmountCents() <= 0 { return ErrInvalidAmount }",
          "90 |   return db.InsertDebit(req.EventId, req.AmountCents)",
          "91 | }",
        ].join("\n"),
      },
      " without a fallback.",
    ],
    checklist: [
      "AST call graph → 4 repos linked via protobuf field #2",
      "Safe migration plan → dual-write field #4 suggested",
    ],
    approvalRepo: "acme/ledger-worker",
    approvalSummary:
      "Sync latest main branch (19 changed files) into symbol graph?",
    approvalFiles: 19,
  },
  {
    id: "trace",
    name: "Trace Bot",
    preview: "Traced RabbitMQ DLQ spike...",
    timestamp: "Friday 9:32 AM",
    openingMsg: [
      "Found why settlement jobs routed to payments.dlx. Workers cap at 5 exponential retries in ",
      {
        cite: "@orders/retry_saga.go:102-118",
        file: "order-service/orders/retry_saga.go:102-118",
        sha: "7c82d0e",
        code: [
          "102 | const maxAttempts = 5",
          "103 | if job.Attempt >= maxAttempts {",
          '104 |   return dlq.PublishToDeadLetter(ctx, job, "payments.dlx")',
          "105 | }",
        ].join("\n"),
      },
      ".",
    ],
    userReply: "is the otel trace context preserved into the dlq?",
    followUpMsg: [
      "Yes — custom AMQP header propagation runs in ",
      {
        cite: "@pkg/amqp/trace.go:31-44",
        file: "order-service/pkg/amqp/trace.go:31-44",
        sha: "7c82d0e",
        code: [
          "31 | headers := amqp.Table{}",
          "32 | otel.GetTextMapPropagator().Inject(ctx, AMQPHeaderCarrier(headers))",
          "33 | return ch.PublishWithContext(ctx, dlx, key, false, false, msg)",
        ].join("\n"),
      },
      ".",
    ],
    checklist: [
      "Dead-letter trigger → maxAttempts = 5 confirmed",
      "Trace propagation → W3C traceparent injected",
    ],
    approvalRepo: "acme/notification-worker",
    approvalSummary:
      "Index consumer handlers to complete end-to-end AMQP trace?",
    approvalFiles: 51,
  },
  {
    id: "audit",
    name: "Audit Bot",
    preview: "Verified 28 checkout routes...",
    timestamp: "Friday 10:04 AM",
    openingMsg: [
      "Scanned all 28 public checkout handlers. Sliding-window rate limiting is enforced via ",
      {
        cite: "@middleware/ratelimit.ts:19-34",
        file: "api-gateway/middleware/ratelimit.ts:19-34",
        sha: "4a9f02d",
        code: [
          "23 | const key = `rl:${ip}:${route}`;",
          "24 | const count = await redis.incr(key);",
          "25 | if (count === 1) await redis.pexpire(key, windowMs);",
          "26 | if (count > limit) return { allowed: false, remaining: 0 };",
        ].join("\n"),
      },
      ".",
    ],
    userReply: "any bypass flags left enabled in production config?",
    followUpMsg: [
      "Zero bypasses found. Checked ",
      {
        cite: "@config/prod.yaml:12-19",
        file: "api-gateway/config/prod.yaml:12-19",
        sha: "4a9f02d",
        code: [
          "12 | rate_limit:",
          "13 |   enabled: true",
          "14 |   allow_bypass_header: false",
          "15 |   burst_per_minute: 120",
        ].join("\n"),
      },
      " across all clusters.",
    ],
    checklist: [
      "28 / 28 HTTP handlers → protected by Redis limiter",
      "Bypass header → disabled in production config",
    ],
    approvalRepo: "acme/admin-portal",
    approvalSummary: "Index internal admin routes for RBAC audit coverage?",
    approvalFiles: 87,
  },
  {
    id: "docs",
    name: "Docs Bot",
    preview: "Updated architecture diagram...",
    timestamp: "Friday 10:40 AM",
    openingMsg: [
      "Generated a fresh onboarding guide for new backend engineers referencing ",
      {
        cite: "@cmd/server/main.go:14-41",
        file: "api-gateway/cmd/server/main.go:14-41",
        sha: "2b18e7f",
        code: [
          "14 | func main() {",
          "15 |   cfg := config.MustLoad()",
          "16 |   tracer := telemetry.InitJaeger(cfg.ServiceName)",
          "17 |   defer tracer.Shutdown(context.Background())",
          "18 | }",
        ].join("\n"),
      },
      ".",
    ],
    userReply: "did you include the local minikube setup commands?",
    followUpMsg: [
      "Pulled directly from ",
      {
        cite: "@Tiltfile:1-22",
        file: "api-gateway/Tiltfile:1-22",
        sha: "2b18e7f",
        code: [
          "1 | k8s_yaml(['k8s/deployment.yaml', 'k8s/service.yaml'])",
          "2 | docker_build('acme/api-gateway', '.', live_update=[sync('.', '/app')])",
        ].join("\n"),
      },
      " so the steps stay synced with your actual dev environment.",
    ],
    checklist: [
      "Architecture README → synced to commit @2b18e7f",
      "Local dev commands → verified against Tiltfile",
    ],
    approvalRepo: "acme/engineering-handbook",
    approvalSummary: "Index markdown runbooks alongside source repositories?",
    approvalFiles: 43,
  },
];

export interface ParadeBot {
  id: AllBotId;
  name: string;
  role: string;
  stageIndex: number;
  offsetClass: string;
}

export const PARADE_BOTS: ParadeBot[] = [
  {
    id: "onboard",
    name: "Onboard Bot",
    role: "Explains architecture to new hires",
    stageIndex: 0,
    offsetClass: "translate-y-0",
  },
  {
    id: "sre",
    name: "SRE Bot",
    role: "Correlates alerts to root-cause lines",
    stageIndex: 2,
    offsetClass: "translate-y-4",
  },
  {
    id: "audit",
    name: "Audit Bot",
    role: "Checks RBAC & rate limits on push",
    stageIndex: 1,
    offsetClass: "-translate-y-2",
  },
  {
    id: "refactor",
    name: "Refactor Bot",
    role: "Plans safe cross-repo migrations",
    stageIndex: 2,
    offsetClass: "translate-y-5",
  },
  {
    id: "docs",
    name: "Docs Bot",
    role: "Keeps runbooks pinned to real code",
    stageIndex: 3,
    offsetClass: "-translate-y-3",
  },
  {
    id: "index",
    name: "Index Bot",
    role: "Parses AST trees in sub-second webhooks",
    stageIndex: 1,
    offsetClass: "translate-y-4",
  },
  {
    id: "trace",
    name: "Trace Bot",
    role: "Follows gRPC & RabbitMQ call chains",
    stageIndex: 2,
    offsetClass: "translate-y-2",
  },
  {
    id: "citation",
    name: "Citation Bot",
    role: "Anchors every claim to exact git SHAs",
    stageIndex: 3,
    offsetClass: "translate-y-5",
  },
  {
    id: "graph",
    name: "Graph Bot",
    role: "Maps cross-service symbol dependencies",
    stageIndex: 0,
    offsetClass: "translate-y-1",
  },
];

export interface PipelineStage {
  id: string;
  step: string;
  label: string;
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
      "Authenticate via GitHub OAuth or GitHub App. Choose individual repos or entire organizations—zero write permissions required.",
  },
  {
    id: "index",
    step: "02",
    label: "Select & Index",
    title: "Toggle indexing in front of any repository",
    description:
      "Tree-sitter AST parsers chunk functions, interfaces, and protobuf contracts cleanly—no naive fixed-token line splits.",
  },
  {
    id: "graph",
    step: "03",
    label: "AST Graph",
    title: "Cross-repository symbol & call-edge resolution",
    description:
      "CodeAtlas links callers, callees, and gRPC/REST boundaries across Go, TypeScript, Java, and Python services automatically.",
  },
  {
    id: "chat",
    step: "04",
    label: "Cited Chat",
    title: "Every answer backed by commit-pinned lines",
    description:
      "Ask complex debugging or architecture questions and jump straight to the exact file, line range, and Git commit SHA.",
  },
];

export interface SandboxRepo {
  name: string;
  lang: string;
  files: number;
  initialIndexed: boolean;
}

export const SANDBOX_REPOS: SandboxRepo[] = [
  { name: "acme/api-gateway", lang: "Go", files: 148, initialIndexed: true },
  { name: "acme/billing-core", lang: "Go", files: 142, initialIndexed: true },
  {
    name: "acme/web-console",
    lang: "TypeScript",
    files: 312,
    initialIndexed: false,
  },
  {
    name: "acme/event-pipeline",
    lang: "Java",
    files: 94,
    initialIndexed: false,
  },
];

export interface CaseStudyItem {
  category: string;
  bots: AllBotId[];
  title: string;
  description: string;
  beforeText: string;
  afterText: string;
  listHeader: string;
  rows: { label: string; badge: string; highlight?: boolean }[];
  calloutBot: AllBotId;
  calloutName: string;
  calloutText: string;
}

export const CASE_STUDIES: CaseStudyItem[] = [
  {
    category: "Onboarding & Platform",
    bots: ["trace"],
    title: "New engineers ship on day one.",
    description:
      "Platform teams connect core services once so new hires can trace auth flows, webhook locks, and deployment pipelines without interrupting senior engineers.",
    beforeText: "Weeks pinging staff engineers on Slack for repo context.",
    afterText: "12 minutes to first merged PR.",
    listHeader: "Onboarding questions · answered with citations",
    rows: [
      { label: "How does webhook idempotency work?", badge: "Cited" },
      { label: "Where are EdDSA JWT keys rotated?", badge: "Cited" },
      { label: "Which service owns Stripe retries?", badge: "Cited" },
    ],
    calloutBot: "trace",
    calloutName: "Trace Bot",
    calloutText: "Three walkthroughs generated with commit-pinned line links.",
  },
  {
    category: "Incident Response & SRE",
    bots: ["docs", "citation"],
    title: "Root cause in minutes, not hours.",
    description:
      "On-call engineers pair Trace Bot and Citation Bot to follow errors across gRPC gateways, RabbitMQ queues, and PostgreSQL queries in a single thread.",
    beforeText: "2 hours grepping across 14 microservice repositories.",
    afterText: "4 minutes.",
    listHeader: "Incident #418 · cross-service call stack",
    rows: [
      { label: "api-gateway · POST /v2/settle", badge: "Matched" },
      { label: "order-service · retry_saga.go:104", badge: "Matched" },
      {
        label: "payments.dlx · maxAttempts=5",
        badge: "Root cause",
        highlight: true,
      },
    ],
    calloutBot: "citation",
    calloutName: "Citation Bot",
    calloutText:
      "Isolated the retry cap across 3 repos. Permalink shared in incident channel.",
  },
  {
    category: "Architecture & Refactors",
    bots: ["graph"],
    title: "Zero-surprise contract refactors.",
    description:
      "Before renaming a protobuf field or database column, Graph Bot enumerates every cross-repo caller, test fixture, and API consumer automatically.",
    beforeText: "3 days manually auditing callers across org repos.",
    afterText: "Under 30 seconds.",
    listHeader: "Blast radius · proto/billing.proto",
    rows: [
      { label: "gRPC Consumers", badge: "4 services found" },
      { label: "Integration Tests", badge: "11 specs impacted" },
      { label: "Migration Plan", badge: "Dual-write ready" },
    ],
    calloutBot: "graph",
    calloutName: "Graph Bot",
    calloutText: "Every caller, schema, and test mapped. Ready for your PR.",
  },
];

export const FOOTER_COLUMNS = [
  {
    heading: "Product",
    links: [
      "Overview",
      "Repo Indexing",
      "AST Symbol Graph",
      "Cited Chat",
      "GitHub App",
      "MCP Server",
      "Pricing",
    ],
  },
  {
    heading: "Engineering",
    links: [
      "Onboarding",
      "Incident Debugging",
      "Security Audits",
      "Large Refactors",
      "Monorepos",
      "Microservices",
    ],
  },
  {
    heading: "Developers",
    links: [
      "API Overview",
      "Webhook Sync",
      "Tree-sitter Parsers",
      "Changelog",
      "Documentation",
      "Status",
    ],
  },
  {
    heading: "Security",
    links: [
      "Zero Retention",
      "GitHub Scopes",
      "KMS Encryption",
      "SOC 2 Type II",
      "Self-Hosted VPC",
      "Privacy Policy",
    ],
  },
  {
    heading: "Company",
    links: ["About CodeAtlas", "Blog", "Careers", "Contact"],
  },
];
