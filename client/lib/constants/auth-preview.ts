export type BotId = "index" | "citation" | "graph" | "trace" | "audit";

export interface BotCitation {
  cite: string;
  file: string;
  sha: string;
  code: string;
}

export type BotMessagePart = string | BotCitation;

export interface BotPreviewConfig {
  id: BotId;
  name: string;
  userMsg: string;
  timestamp: string;
  botMsgParts: BotMessagePart[];
  callout: string;
}

export interface GitHubPermissionItem {
  label: string;
  badge: string;
}

export interface PreviewRepoItem {
  name: string;
  status: string;
}

export const BOT_IDS: BotId[] = [
  "index",
  "citation",
  "graph",
  "trace",
  "audit",
];

export const AUTH_BOT_PREVIEWS: Record<BotId, BotPreviewConfig> = {
  index: {
    id: "index",
    name: "Index Bot",
    userMsg: "Index the latest billing webhook changes and check retries.",
    timestamp: "Today 10:12 AM",
    botMsgParts: [
      "Indexed 142 files in 1.4s. Webhook retries are deduplicated atomically in ",
      {
        cite: "@gateway/webhook.go:42-68",
        file: "gateway/webhook.go:42-68",
        sha: "8f3a1c2",
        code: [
          "44 | evt, err := webhook.ConstructEvent(r.Body, sig, secret)",
          "45 | if err := store.AcquireIdempotencyLock(ctx, evt.ID); err != nil {",
          "46 |   return ErrDuplicateEvent // Deduplicates Stripe retries",
          "47 | }",
        ].join("\n"),
      },
      " with a 24h Redis TTL.",
    ],
    callout: "Three commit-pinned citations verified across 2 repos.",
  },
  citation: {
    id: "citation",
    name: "Citation Bot",
    userMsg: "Where is the JWT refresh token rotation enforced?",
    timestamp: "Today 10:14 AM",
    botMsgParts: [
      "EdDSA signature checks and JTI revocation happen synchronously in ",
      {
        cite: "@auth/jwt_rotate.go:19-38",
        file: "auth/jwt_rotate.go:19-38",
        sha: "e4a110b",
        code: [
          "20 | claims, err := jwt.ParseEdDSA(raw, keyRing.ActiveSet())",
          "21 | if err != nil || revokedBloom.Contains(ctx, claims.JTI) {",
          "22 |   return nil, ErrTokenRevoked",
          "23 | }",
        ].join("\n"),
      },
      " before minting a new pair.",
    ],
    callout: "Every answer anchored to exact Git commit SHAs.",
  },
  graph: {
    id: "graph",
    name: "Graph Bot",
    userMsg: "What downstream services break if I rename amount_cents?",
    timestamp: "Today 10:18 AM",
    botMsgParts: [
      "Traced 4 cross-repo AST callers. The primary gRPC contract lives in ",
      {
        cite: "@proto/billing.proto:18-29",
        file: "proto/billing.proto:18-29",
        sha: "c92d41a",
        code: [
          "18 | message SettlementRequest {",
          "19 |   string event_id = 1;",
          "20 |   int64 amount_cents = 2; // 4 downstream consumers",
          "21 | }",
        ].join("\n"),
      },
      " and feeds billing-core.",
    ],
    callout: "Cross-repo symbol graph updated on every git push.",
  },
  trace: {
    id: "trace",
    name: "Trace Bot",
    userMsg: "Why did order settlement jobs hit the dead-letter queue?",
    timestamp: "Today 10:22 AM",
    botMsgParts: [
      "Workers exhaust their 5-attempt exponential backoff cap in ",
      {
        cite: "@orders/retry_saga.go:102-118",
        file: "orders/retry_saga.go:102-118",
        sha: "7c82d0e",
        code: [
          "103 | const maxAttempts = 5",
          "104 | if job.Attempt >= maxAttempts {",
          '105 |   return dlq.PublishToDeadLetter(ctx, job, "payments.dlx")',
          "106 | }",
        ].join("\n"),
      },
      " and route to payments.dlx.",
    ],
    callout: "Traced full call stack across 3 microservices in 148ms.",
  },
  audit: {
    id: "audit",
    name: "Audit Bot",
    userMsg: "Are any public checkout routes missing rate limiting?",
    timestamp: "Today 10:25 AM",
    botMsgParts: [
      "Scanned 28 HTTP handlers. All checkout routes inherit the sliding window guard in ",
      {
        cite: "@middleware/ratelimit.ts:19-34",
        file: "middleware/ratelimit.ts:19-34",
        sha: "4a9f02d",
        code: [
          "24 | const count = await redis.incr(key);",
          "25 | if (count > limit) {",
          "26 |   return { allowed: false, remaining: 0 };",
          "27 | }",
        ].join("\n"),
      },
      " with 0 unprotected paths.",
    ],
    callout: "Zero unprotected endpoints found across acme/api-gateway.",
  },
};

export const GITHUB_PERMISSIONS: GitHubPermissionItem[] = [
  { label: "Read-only repository access", badge: "repo:read" },
  { label: "Select specific repos to index", badge: "Granular" },
  { label: "Zero source code training retention", badge: "Encrypted" },
];

export const PREVIEW_REPOSITORIES: PreviewRepoItem[] = [
  { name: "acme/api-gateway", status: "Indexed" },
  { name: "acme/billing-core", status: "Indexed" },
  { name: "acme/auth-service", status: "AST synced" },
];
