"use client";

import * as React from "react";
import { SignatureRule } from "@/components/brand/signature-rule";
import { PIPELINE_STAGES, SANDBOX_REPOS } from "@/lib/constants/landing";
import { useLandingModals } from "@/components/features/landing/landing-modals";

export function HowItWorks() {
  const { showToast } = useLandingModals();
  const [activeStage, setActiveStage] = React.useState(1);
  const [indexedRepos, setIndexedRepos] = React.useState<
    Record<string, boolean>
  >(() =>
    Object.fromEntries(SANDBOX_REPOS.map((r) => [r.name, r.initialIndexed])),
  );
  const [indexingRepo, setIndexingRepo] = React.useState<string | null>(null);

  const stage = PIPELINE_STAGES[activeStage];

  const handleToggleRepoIndex = (repoName: string) => {
    if (indexedRepos[repoName]) {
      showToast(`${repoName} is already indexed and synced.`);
      return;
    }
    setIndexingRepo(repoName);
    setTimeout(() => {
      setIndexedRepos((prev) => ({ ...prev, [repoName]: true }));
      setIndexingRepo(null);
      showToast(`Indexed ${repoName} with repository RAG.`);
    }, 850);
  };

  return (
    <section
      id="pipeline"
      className="w-full max-w-[1160px] mx-auto px-6 sm:px-8 py-20 sm:py-24"
    >
      <SignatureRule className="mb-12" />

      {/* Split Section Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start mb-14">
        <div className="lg:col-span-6">
          <h2 className="text-[36px] sm:text-[48px] font-semibold leading-[1.06] tracking-editorial text-white">
            Understand code in
            <br />
            four simple steps.
          </h2>
        </div>
        <div className="lg:col-span-6 space-y-4 text-[15.5px] leading-[1.6] text-[#8E8E93]">
          <p>
            <span className="text-white font-medium">
              CodeAtlas connects to your GitHub repositories for focused
              repository reading.
            </span>{" "}
            Choose a repository, select an indexing mode, and ask grounded
            questions from one web-based workspace.
          </p>
          <p>
            Run Basic or Hierarchical RAG and review relevant file references
            with the context retrieved for each answer.
          </p>
        </div>
      </div>

      {/* Interactive 4-Stage Pipeline Sandbox */}
      <div className="rounded-[28px] bg-[#141414] hairline p-5 sm:p-8">
        {/* Stage Tabs */}
        <div
          className="grid grid-cols-2 lg:grid-cols-4 gap-2 mb-7"
          role="tablist"
          aria-label="CodeAtlas Pipeline Stages"
        >
          {PIPELINE_STAGES.map((item, idx) => {
            const isActive = idx === activeStage;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveStage(idx)}
                className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl text-left transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#202020] border border-white/15 text-white"
                    : "bg-[#191919] border border-white/[0.05] text-[#8E8E93] hover:text-white"
                }`}
              >
                <span className="text-[11px] font-mono text-[#636366]">
                  {item.step}
                </span>
                <span className="text-[13px] font-medium truncate">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Stage Content Panel */}
        <div
          key={stage.id}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center animate-swap"
        >
          <div className="lg:col-span-5 space-y-3">
            <div className="text-[12px] font-mono text-[#52D1B8]">
              STEP {stage.step} · {stage.label.toUpperCase()}
            </div>
            <h3 className="text-[24px] sm:text-[28px] font-semibold tracking-editorial text-white leading-tight">
              {stage.title}
            </h3>
            <p className="text-[14.5px] leading-relaxed text-[#8E8E93]">
              {stage.description}
            </p>
          </div>

          <div className="lg:col-span-7 rounded-2xl bg-[#1A1A1A] hairline-subtle p-5">
            {activeStage === 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[12px] text-[#8E8E93] pb-2 border-b border-white/[0.06]">
                  <span>GitHub connection</span>
                  <span className="font-mono text-[#4ADE80]">Read-only</span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <div>
                    <div className="text-[13.5px] font-medium text-white">
                      personal repositories
                    </div>
                    <div className="text-[12px] text-[#636366]">
                      Individual account · 4 repositories available
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#242424] text-[12px] font-mono text-white">
                    Connected
                  </span>
                </div>
                <div className="rounded-xl bg-[#121212] hairline p-3 font-mono text-[11.5px] text-[#8E8E93]">
                  scopes: contents:read · metadata:read
                </div>
              </div>
            )}

            {activeStage === 1 && (
              <div className="divide-y divide-white/[0.06]">
                {SANDBOX_REPOS.map((repo) => {
                  const isDone = indexedRepos[repo.name];
                  const isRunning = indexingRepo === repo.name;
                  return (
                    <div
                      key={repo.name}
                      className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <div className="text-[13px] font-mono text-white truncate">
                          {repo.name}
                        </div>
                        <div className="text-[11.5px] text-[#636366]">
                          {repo.lang} · {repo.files} files
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleRepoIndex(repo.name)}
                        disabled={isRunning}
                        className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all cursor-pointer shrink-0 ${
                          isDone
                            ? "bg-[#16261C] text-[#4ADE80] border border-[#22C55E]/25"
                            : isRunning
                              ? "bg-[#262626] text-[#8E8E93]"
                              : "bg-white text-[#0A0A0A] hover:bg-white/90"
                        }`}
                      >
                        {isDone
                          ? "Indexed"
                          : isRunning
                            ? "Indexing..."
                            : "Index"}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {activeStage === 2 && (
              <div className="space-y-3 font-mono text-[12px]">
                <div className="text-[#8E8E93] font-sans text-[12px]">
                  RAG Hierarchy · payment-api
                </div>
                <div className="rounded-xl bg-[#121212] hairline p-3.5 space-y-2">
                  <div className="text-[#52D1B8]">
                    repo/overview → Project architecture &amp; entry points
                  </div>
                  <div className="pl-4 text-[#D4D4D8]">
                    ├─ internal/store/ → Caching &amp; lock helpers
                  </div>
                  <div className="pl-4 text-[#D4D4D8]">
                    ├─ store/redis_lock.go → AcquireIdempotencyLock()
                  </div>
                  <div className="pl-4 text-[#60A5FA]">
                    └─ chunk #4 (lines 18–31) → Matched: SET NX EX atomic lock
                  </div>
                </div>
              </div>
            )}

            {activeStage === 3 && (
              <div className="space-y-3">
                <div className="flex justify-end">
                  <div className="rounded-full bg-white text-[#0A0A0A] px-3.5 py-1.5 text-[12.5px] font-medium">
                    How do we prevent duplicate Stripe charges?
                  </div>
                </div>
                <div className="rounded-2xl bg-[#242424] hairline-subtle p-3.5 text-[13px] text-[#E5E5EA] leading-relaxed">
                  An atomic Redis SET NX lock runs in{" "}
                  <span className="font-mono text-[#60A5FA]">
                    @gateway/settle.go:44
                  </span>{" "}
                  with a 24h TTL before enqueueing settlement jobs.
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
