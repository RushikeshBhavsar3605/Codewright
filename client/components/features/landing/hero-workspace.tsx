"use client";

import * as React from "react";
import { useLandingModals } from "@/components/features/landing/landing-modals";

interface CodeLine {
  num: number;
  content: React.ReactNode;
}

interface PreviewThread {
  id: string;
  repo: string;
  title: string;
  age: string;
  reasonedTime: string;
  question: string;
  introPrefix: string;
  fileRef: string;
  introSuffix: string;
  heading: string;
  summary: string;
  bullets: Array<{
    text: string;
    code?: string;
    suffix?: string;
  }>;
  snippet: {
    lang: string;
    lines: CodeLine[];
  };
}

const OWNER = "alex";

const PREVIEW_THREADS: PreviewThread[] = [
  {
    id: "redis-lock",
    repo: "payment-api",
    title: "Where is the Redis lock kept atomic?",
    age: "9m",
    reasonedTime: "2.4s",
    question: "Where is the Redis lock kept atomic for webhook retries?",
    introPrefix: "Based on the indexed context in ",
    fileRef: "store/redis_lock.go",
    introSuffix:
      ", idempotency locks are acquired atomically before settling a webhook:",
    heading: "Atomic Lock Acquisition",
    summary:
      "The handler guards each webhook event with a single Redis command so duplicate deliveries cannot race.",
    bullets: [
      {
        text: "Uses ",
        code: "SetNX",
        suffix:
          " with a 24h expiration in one round-trip to prevent orphaned keys.",
      },
      {
        text: "Scoped per event ID inside ",
        code: "AcquireIdempotencyLock()",
        suffix: " before enqueueing settlement work.",
      },
    ],
    snippet: {
      lang: "go",
      lines: [
        {
          num: 1,
          content: (
            <>
              <span className="text-[#F472B6]">func</span>{" "}
              <span className="text-[#E5E5EA]">AcquireIdempotencyLock</span>
              <span className="text-[#8E8E93]">(ctx context.Context, key </span>
              <span className="text-[#93C5FD]">string</span>
              <span className="text-[#8E8E93]">) (</span>
              <span className="text-[#93C5FD]">bool</span>
              <span className="text-[#8E8E93]">, </span>
              <span className="text-[#93C5FD]">error</span>
              <span className="text-[#8E8E93]">) {"{"}</span>
            </>
          ),
        },
        {
          num: 2,
          content: (
            <>
              {"  "}
              <span className="text-[#F472B6]">return</span>{" "}
              <span className="text-[#E5E5EA]">rdb.SetNX(ctx, </span>
              <span className="text-[#86EFAC]">&quot;lock:&quot;</span>
              <span className="text-[#E5E5EA]">+key, </span>
              <span className="text-[#FDE68A]">1</span>
              <span className="text-[#E5E5EA]">, 24*time.Hour).Result()</span>
            </>
          ),
        },
        {
          num: 3,
          content: <span className="text-[#8E8E93]">{"}"}</span>,
        },
      ],
    },
  },
  {
    id: "jwt-check",
    repo: "payment-api",
    title: "How are incoming JWT tokens verified?",
    age: "11m",
    reasonedTime: "1.9s",
    question: "How are incoming JWT tokens verified on protected routes?",
    introPrefix: "From ",
    fileRef: "middleware/auth.go",
    introSuffix:
      ", requests pass through a bearer token guard before hitting route handlers:",
    heading: "Token Validation Flow",
    summary:
      "The middleware parses the Authorization header, validates signature and expiry, and injects claims into request context.",
    bullets: [
      {
        text: "Rejects missing or malformed headers early with ",
        code: "401 Unauthorized",
        suffix: ".",
      },
      {
        text: "Attaches ",
        code: "claims.Subject",
        suffix: " to the request context for downstream handlers.",
      },
    ],
    snippet: {
      lang: "go",
      lines: [
        {
          num: 1,
          content: (
            <>
              <span className="text-[#E5E5EA]">claims, err := verifier.</span>
              <span className="text-[#93C5FD]">Verify</span>
              <span className="text-[#E5E5EA]">(token)</span>
            </>
          ),
        },
        {
          num: 2,
          content: (
            <>
              <span className="text-[#F472B6]">if</span>{" "}
              <span className="text-[#E5E5EA]">err != </span>
              <span className="text-[#FDE68A]">nil</span>{" "}
              <span className="text-[#8E8E93]">{"{"}</span>
            </>
          ),
        },
        {
          num: 3,
          content: (
            <>
              {"  "}
              <span className="text-[#E5E5EA]">http.Error(w, </span>
              <span className="text-[#86EFAC]">&quot;invalid token&quot;</span>
              <span className="text-[#E5E5EA]">, http.StatusUnauthorized)</span>
            </>
          ),
        },
        {
          num: 4,
          content: <span className="text-[#8E8E93]">{"}"}</span>,
        },
      ],
    },
  },
  {
    id: "notes-layout",
    repo: "notes-web",
    title: "Explain the folder layout and state sync",
    age: "14h",
    reasonedTime: "3.1s",
    question: "Explain the folder layout and how notes persist locally.",
    introPrefix: "In ",
    fileRef: "src/hooks/use-notes-store.ts",
    introSuffix: ", note documents sync through a debounced persistence hook:",
    heading: "Client Persistence Layer",
    summary:
      "Routes under app/notes compose the editor shell while state updates are batched before writing.",
    bullets: [
      {
        text: "Batches rapid keystrokes with a ",
        code: "300ms",
        suffix: " debounce window.",
      },
      {
        text: "Hydrates initial state inside ",
        code: "useNotesStore()",
        suffix: " with schema fallback on corrupt storage.",
      },
    ],
    snippet: {
      lang: "ts",
      lines: [
        {
          num: 1,
          content: (
            <>
              <span className="text-[#F472B6]">const</span>{" "}
              <span className="text-[#E5E5EA]">saveDraft = </span>
              <span className="text-[#93C5FD]">debounce</span>
              <span className="text-[#8E8E93]">
                ((doc: NoteDoc) =&gt; {"{"}
              </span>
            </>
          ),
        },
        {
          num: 2,
          content: (
            <>
              {"  "}
              <span className="text-[#E5E5EA]">
                localStorage.setItem(doc.id, JSON.stringify(doc));
              </span>
            </>
          ),
        },
        {
          num: 3,
          content: (
            <>
              <span className="text-[#8E8E93]">{"}"}, </span>
              <span className="text-[#FDE68A]">300</span>
              <span className="text-[#8E8E93]">);</span>
            </>
          ),
        },
      ],
    },
  },
];

function CodewrightMark({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 128 128"
      width="16"
      height="16"
      role="img"
      aria-label="Codewright core ring badge"
    >
      <circle cx="64" cy="64" r="56" fill="#0A0A0A" />
      <path
        d="M64 30 A34 34 0 1 0 97.6 71.2 L78.8 67.6 A15 15 0 1 1 64 49 Z"
        fill="#FFFFFF"
      />
      <circle cx="85" cy="43" r="10.5" fill="#FFFFFF" />
    </svg>
  );
}

export function HeroWorkspace() {
  const { openOAuth, showToast } = useLandingModals();
  const [activeThreadId, setActiveThreadId] = React.useState<string | null>(
    PREVIEW_THREADS[0].id,
  );
  const [scopeFilter, setScopeFilter] = React.useState<"all" | "repo">("all");

  const activeThread =
    PREVIEW_THREADS.find((t) => t.id === activeThreadId) ?? null;
  const activeRepo = activeThread?.repo ?? PREVIEW_THREADS[0].repo;

  const visibleThreads =
    scopeFilter === "all"
      ? PREVIEW_THREADS
      : PREVIEW_THREADS.filter((t) => t.repo === activeRepo);

  const repoCount = PREVIEW_THREADS.filter((t) => t.repo === activeRepo).length;

  return (
    <section className="w-full max-w-[1160px] mx-auto px-6 sm:px-8 pt-10 pb-20 sm:pt-14 sm:pb-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start mb-12 sm:mb-14">
        <div className="lg:col-span-7">
          <h1 className="text-[42px] sm:text-[56px] font-semibold leading-[1.03] tracking-editorial text-white mb-7">
            Understand any
            <br />
            codebase faster.
          </h1>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={openOAuth}
              className="h-11 px-6 rounded-full bg-white text-[#0A0A0A] text-[14px] font-medium hover:bg-white/90 active:scale-[0.99] transition-all cursor-pointer"
            >
              Connect GitHub
            </button>
            <a
              href="#pipeline"
              className="h-11 px-6 rounded-full bg-transparent border border-white/15 text-white text-[14px] font-medium hover:bg-white/[0.04] hover:border-white/25 active:scale-[0.99] transition-all cursor-pointer inline-flex items-center"
            >
              See how it works
            </a>
          </div>
        </div>
        <div className="lg:col-span-5 lg:pt-3">
          <p className="text-[16px] sm:text-[17px] leading-[1.58] text-[#8E8E93]">
            <span className="text-white font-medium">
              Connect your GitHub repositories,
            </span>{" "}
            index them on demand, and ask grounded questions directly in the
            browser.
          </p>
        </div>
      </div>

      {/* Elevated Showcase Bezel */}
      <div className="rounded-[24px] p-1.5 sm:p-2 bg-gradient-to-b from-white/[0.09] via-white/[0.04] to-white/[0.02] shadow-[0_30px_90px_rgba(0,0,0,0.75)]">
        <div className="rounded-[18px] bg-[#0E0E0F] border border-white/[0.08] p-2.5 sm:p-3 flex flex-col lg:flex-row gap-3 min-h-[520px]">
          {/* Slim Floating Left Sidebar */}
          <aside className="w-full lg:w-[252px] shrink-0 rounded-2xl bg-[#141416] border border-white/[0.08] p-3 flex flex-col">
            <div className="flex items-center justify-between px-1 mb-3">
              <div className="flex items-center gap-2 text-white">
                <CodewrightMark className="w-4 h-4 text-white" />
                <span className="text-[11.5px] font-semibold tracking-[0.14em] uppercase">
                  Codewright
                </span>
              </div>
              <span
                className="w-6 h-6 rounded-md border border-white/[0.08] flex items-center justify-center text-[#71717A]"
                aria-hidden="true"
              >
                <svg
                  className="w-3.5 h-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.6}
                >
                  <rect x="3" y="4" width="18" height="16" rx="2" />
                  <path d="M9 4v16" />
                </svg>
              </span>
            </div>

            <button
              type="button"
              onClick={() => setActiveThreadId(null)}
              className="w-full h-8 rounded-full border border-white/[0.1] bg-[#1A1A1D] hover:bg-white/[0.07] text-[12px] font-medium text-white transition-colors mb-2.5 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <svg
                className="w-3.5 h-3.5 text-[#A1A1AA]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden="true"
              >
                <path d="M12 5v14M5 12h14" />
              </svg>
              <span>New thread</span>
            </button>

            <div className="flex items-center gap-2 h-8 px-2.5 rounded-xl bg-[#101012] border border-white/[0.07] text-[11.5px] text-[#52525B] mb-2.5">
              <svg
                className="w-3.5 h-3.5 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <span>Search history...</span>
            </div>

            <div className="grid grid-cols-2 p-0.5 rounded-full bg-[#101012] border border-white/[0.07] text-[11px] mb-3">
              <button
                type="button"
                onClick={() => setScopeFilter("all")}
                className={`py-1 rounded-full font-medium transition-colors cursor-pointer ${
                  scopeFilter === "all"
                    ? "bg-[#222226] text-white"
                    : "text-[#71717A] hover:text-white/80"
                }`}
              >
                All repos{" "}
                <span className="text-[#71717A] ml-0.5">
                  {PREVIEW_THREADS.length}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setScopeFilter("repo")}
                className={`py-1 rounded-full font-medium transition-colors cursor-pointer ${
                  scopeFilter === "repo"
                    ? "bg-[#222226] text-white"
                    : "text-[#71717A] hover:text-white/80"
                }`}
              >
                This repo{" "}
                <span className="text-[#71717A] ml-0.5">{repoCount}</span>
              </button>
            </div>

            <div className="border-t border-white/[0.06] pt-2.5 mb-1.5">
              <div className="text-[10px] font-medium tracking-[0.08em] uppercase text-[#52525B] px-1">
                TODAY
              </div>
            </div>

            <div className="space-y-1 flex-1">
              {visibleThreads.map((thread) => {
                const isActive = thread.id === activeThreadId;
                return (
                  <button
                    key={thread.id}
                    type="button"
                    onClick={() => setActiveThreadId(thread.id)}
                    className={`w-full text-left px-2.5 py-2 rounded-xl transition-all cursor-pointer border ${
                      isActive
                        ? "bg-white/[0.05] border-white/[0.1]"
                        : "bg-transparent border-transparent hover:bg-white/[0.03]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                            isActive ? "bg-[#22C55E]" : "bg-[#52525B]"
                          }`}
                        />
                        <span
                          className={`text-[12px] truncate ${
                            isActive
                              ? "text-white font-medium"
                              : "text-[#A1A1AA]"
                          }`}
                        >
                          {thread.title}
                        </span>
                      </div>
                      <span className="text-[10px] text-[#52525B] shrink-0">
                        {thread.age}
                      </span>
                    </div>
                    <div className="text-[10.5px] text-[#52525B] font-mono pl-3.5 mt-0.5 truncate">
                      {thread.repo}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Sidebar Footer */}
            <div className="mt-4 pt-3 border-t border-white/[0.06] space-y-2">
              <button
                type="button"
                onClick={openOAuth}
                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-[#1A1A1D] border border-white/[0.07] hover:bg-white/[0.06] transition-colors cursor-pointer"
              >
                <span className="text-[11.5px] text-[#D4D4D8]">
                  ← Repositories
                </span>
                <span className="px-1.5 py-0.5 rounded bg-white/[0.06] text-[10px] text-[#8E8E93]">
                  Dashboard
                </span>
              </button>
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-white/[0.1] border border-white/[0.12] flex items-center justify-center text-[10px] font-mono text-white">
                    a
                  </span>
                  <span className="text-[11.5px] text-[#A1A1AA]">@{OWNER}</span>
                </div>
                <span className="px-1.5 py-0.5 rounded bg-white/[0.05] border border-white/[0.07] text-[10px] font-mono text-[#636366]">
                  ⌘B
                </span>
              </div>
            </div>
          </aside>

          {/* Main Chat Workspace */}
          <div className="flex-1 min-w-0 rounded-2xl bg-[#101012] border border-white/[0.06] flex flex-col justify-between px-4 sm:px-7 py-3.5">
            <div>
              {/* Top Repo Header */}
              <div className="border-b border-white/[0.07] pb-3 mb-5 flex items-center justify-between">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#17171A] border border-white/[0.09] text-[12px] font-mono text-white">
                  <span className="text-[#60A5FA]">@</span>
                  <span>
                    {OWNER}/{activeRepo}
                  </span>
                  <svg
                    className="w-3 h-3 text-[#71717A] ml-0.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    aria-hidden="true"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </div>
              </div>

              {activeThread ? (
                <div
                  key={activeThread.id}
                  className="w-full max-w-[680px] mx-auto space-y-4 animate-swap"
                >
                  {/* Dark User Message Bubble */}
                  <div className="flex justify-end">
                    <div className="max-w-[85%] rounded-2xl bg-[#1A1A1D] border border-white/[0.09] px-4 py-2 text-[13px] text-[#E5E5EA] leading-snug">
                      {activeThread.question}
                    </div>
                  </div>

                  {/* Collapsed Reasoning Pill matching actual chat UI */}
                  <div className="rounded-xl bg-[#141416] border border-white/[0.06] px-3.5 py-2 text-[11.5px] font-mono text-[#71717A]">
                    Reasoned for {activeThread.reasonedTime}
                  </div>

                  {/* Frameless Assistant Markdown Reply */}
                  <div className="space-y-3 text-[13px] text-[#D4D4D8] leading-[1.6]">
                    <p>
                      {activeThread.introPrefix}
                      <code className="px-1.5 py-0.5 rounded bg-white/[0.07] border border-white/[0.06] font-mono text-[11.5px] text-[#E5E5EA]">
                        {activeThread.fileRef}
                      </code>
                      {activeThread.introSuffix}
                    </p>

                    <div className="pt-0.5">
                      <h3 className="text-[14.5px] font-semibold text-white mb-1">
                        {activeThread.heading}
                      </h3>
                      <p className="text-[#B4B4BC] mb-2">
                        {activeThread.summary}
                      </p>
                      <ul className="space-y-1 pl-4 list-disc text-[#B4B4BC]">
                        {activeThread.bullets.map((item, i) => (
                          <li key={i}>
                            {item.text}
                            {item.code && (
                              <code className="px-1.5 py-0.5 rounded bg-white/[0.07] border border-white/[0.06] font-mono text-[11.5px] text-[#E5E5EA]">
                                {item.code}
                              </code>
                            )}
                            {item.suffix}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Syntax-Highlighted Code Block */}
                    <div className="rounded-xl bg-[#141416] border border-white/[0.08] overflow-hidden">
                      <div className="flex items-center justify-between px-3.5 py-1.5 border-b border-white/[0.06]">
                        <span className="text-[11px] font-mono text-[#71717A]">
                          {activeThread.snippet.lang}
                        </span>
                        <button
                          type="button"
                          onClick={() => showToast("Copied snippet")}
                          aria-label="Copy code snippet"
                          className="p-1 rounded-md text-[#71717A] hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
                        >
                          <svg
                            className="w-3.5 h-3.5"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={1.7}
                          >
                            <rect x="9" y="9" width="11" height="11" rx="2" />
                            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                          </svg>
                        </button>
                      </div>
                      <pre className="p-3.5 text-[11.5px] font-mono leading-[1.65] overflow-x-auto">
                        <code>
                          {activeThread.snippet.lines.map((line) => (
                            <div key={line.num} className="flex gap-4">
                              <span className="text-[#52525B] select-none w-3 text-right">
                                {line.num}
                              </span>
                              <span>{line.content}</span>
                            </div>
                          ))}
                        </code>
                      </pre>
                    </div>
                  </div>
                </div>
              ) : (
                /* Empty Thread View matching actual Codewright empty state */
                <div className="py-10 sm:py-14 flex flex-col items-center text-center animate-swap">
                  <CodewrightMark className="w-7 h-7 text-white mb-4" />
                  <h3 className="text-[22px] sm:text-[24px] font-semibold text-white tracking-tight mb-2">
                    Chat with your indexed codebase.
                  </h3>
                  <p className="text-[13px] text-[#8E8E93] max-w-[380px] mb-6">
                    Ask questions about this repository and get answers grounded
                    in your indexed code.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-[520px]">
                    <button
                      type="button"
                      onClick={() => setActiveThreadId(PREVIEW_THREADS[0].id)}
                      className="rounded-2xl bg-[#161618] border border-white/[0.08] hover:border-white/[0.16] p-4 text-center transition-colors cursor-pointer"
                    >
                      <div className="text-[11px] text-[#71717A] mb-1">
                        Architecture overview
                      </div>
                      <div className="text-[12.5px] font-medium text-[#E5E5EA] leading-snug">
                        Explain the core modules, entrypoints, and data flow in{" "}
                        {activeRepo}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveThreadId(PREVIEW_THREADS[1].id)}
                      className="rounded-2xl bg-[#161618] border border-white/[0.08] hover:border-white/[0.16] p-4 text-center transition-colors cursor-pointer"
                    >
                      <div className="text-[11px] text-[#71717A] mb-1">
                        Deep dive
                      </div>
                      <div className="text-[12.5px] font-medium text-[#E5E5EA] leading-snug">
                        Where are the most critical error-handling and auth
                        paths in {activeRepo}?
                      </div>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Pill Composer */}
            <div className="w-full max-w-[680px] mx-auto mt-5">
              <div className="flex items-center justify-between gap-3 rounded-full bg-[#161618] border border-white/[0.1] pl-4 pr-1.5 py-1.5">
                <span className="text-[12.5px] text-[#636366] truncate">
                  Ask about {OWNER}/{activeRepo}...
                </span>
                <button
                  type="button"
                  onClick={openOAuth}
                  aria-label="Start chatting with GitHub repository"
                  className="w-7 h-7 rounded-full bg-[#52525B]/70 hover:bg-white text-[#0A0A0A] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                >
                  <svg
                    className="w-3.5 h-3.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 19V5" />
                    <path d="m5 12 7-7 7 7" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
