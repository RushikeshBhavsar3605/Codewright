"use client";

import * as React from "react";
import { SignatureRule } from "@/components/brand/signature-rule";
import { useLandingModals } from "@/components/features/landing/landing-modals";

const INITIAL_QUEUE = [
  { id: "q1", action: "Index", detail: "payment-api (64 files)" },
  { id: "q2", action: "Index", detail: "notes-web · 96 files" },
  { id: "q3", action: "Index", detail: "cli-tool · 38 files" },
];

export function SecuritySection() {
  const { showToast } = useLandingModals();
  const [queue, setQueue] = React.useState(INITIAL_QUEUE);

  const nextAction = queue[0] ?? null;

  const handleDecision = (decision: "approved" | "discarded") => {
    if (!nextAction) return;
    setQueue((prev) => prev.slice(1));
    showToast(
      `${decision === "approved" ? "Approved" : "Discarded"}: ${nextAction.action} ${nextAction.detail}`,
    );
  };

  return (
    <section
      id="security"
      className="w-full max-w-[1160px] mx-auto px-6 sm:px-8 py-20 sm:py-24"
    >
      <SignatureRule className="mb-10" />

      <div className="max-w-2xl mb-12">
        <div className="text-[12.5px] text-[#8E8E93] mb-3">Security</div>
        <h2 className="text-[36px] sm:text-[46px] font-semibold leading-[1.07] tracking-editorial text-white mb-4">
          Simple, privacy-first repo access.
        </h2>
        <p className="text-[15.5px] leading-relaxed text-[#8E8E93]">
          GitHub access stays read-only, and indexing is isolated to the
          repositories and account scope you choose.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Card 1: Isolated Index */}
        <div className="rounded-[28px] bg-[#141414] hairline p-6 flex flex-col justify-between min-h-[380px]">
          <div>
            <h3 className="text-[20px] font-semibold tracking-editorial text-white mb-2">
              Isolated index per repo
            </h3>
            <p className="text-[13.5px] text-[#8E8E93] leading-relaxed mb-6">
              Each repository uses indexing data scoped to your account and
              repository selection.
            </p>

            <div className="rounded-2xl bg-[#1A1A1A] hairline-subtle p-4 space-y-3">
              <div className="text-[11px] text-[#636366]">
                Your indexed repos · 3 active
              </div>
              {[
                { name: "payment-api", meta: "142 chunks · Hierarchical RAG" },
                { name: "notes-web", meta: "96 chunks · Basic RAG" },
                { name: "cli-tool", meta: "38 chunks · Hierarchical RAG" },
              ].map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between gap-2 text-[12px]"
                >
                  <span className="font-mono text-white/90 truncate">
                    {item.name}
                  </span>
                  <span className="text-[#636366] shrink-0">{item.meta}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1A1A1A] hairline-subtle text-[11.5px] text-[#8E8E93] self-start">
            <span>Separate repository indexes · account scoped</span>
          </div>
        </div>

        {/* Card 2: Credentials & Zero Retention */}
        <div className="rounded-[28px] bg-[#141414] hairline p-6 flex flex-col justify-between min-h-[380px]">
          <div>
            <h3 className="text-[20px] font-semibold tracking-editorial text-white mb-2">
              Source stays private &amp; read-only
            </h3>
            <p className="text-[13.5px] text-[#8E8E93] leading-relaxed mb-6">
              GitHub OAuth access is read-only and can be revoked directly from
              GitHub.
            </p>

            <div className="rounded-2xl bg-[#1A1A1A] hairline-subtle p-4 space-y-3">
              <div className="text-[11px] text-[#636366]">
                Active guardrails · enforced
              </div>
              {[
                {
                  name: "GitHub OAuth",
                  badge: "Read-only",
                  note: "never writes",
                },
                {
                  name: "Account Scope",
                  badge: "Individual",
                  note: "per user",
                },
                { name: "Indexing", badge: "On-demand", note: "manual" },
              ].map((row) => (
                <div
                  key={row.name}
                  className="flex items-center justify-between gap-2 text-[12px]"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-white/90 font-medium">
                      {row.name}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-[#262626] text-[10.5px] font-mono text-[#A1A1AA]">
                      {row.badge}
                    </span>
                  </div>
                  <span className="text-[#636366] shrink-0">{row.note}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1A1A1A] hairline-subtle text-[11.5px] text-[#8E8E93] self-start">
            <span>Tokens stay revocable from GitHub</span>
          </div>
        </div>

        {/* Card 3: Approval before it indexes */}
        <div className="rounded-[28px] bg-[#141414] hairline p-6 flex flex-col justify-between min-h-[380px]">
          <div>
            <h3 className="text-[20px] font-semibold tracking-editorial text-white mb-2">
              On-demand manual indexing
            </h3>
            <p className="text-[13.5px] text-[#8E8E93] leading-relaxed mb-6">
              Nothing runs in the background. You choose which public or private
              repositories to index directly from your dashboard.
            </p>

            <div className="rounded-2xl bg-[#1A1A1A] hairline-subtle p-4 space-y-2.5 mb-3">
              <div className="text-[11px] text-[#636366]">
                Selected repository
              </div>
              {queue.length === 0 ? (
                <div className="text-[12.5px] text-[#4ADE80] py-2">
                  All queued actions reviewed.{" "}
                  <button
                    type="button"
                    onClick={() => setQueue(INITIAL_QUEUE)}
                    className="underline text-[#8E8E93] hover:text-white ml-1 cursor-pointer"
                  >
                    Reset
                  </button>
                </div>
              ) : (
                queue.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-2.5 text-[12px]"
                  >
                    <span className="px-2 py-0.5 rounded bg-[#262626] font-mono text-[10.5px] text-white shrink-0">
                      {item.action}
                    </span>
                    <span className="text-[#D4D4D8] truncate">
                      {item.detail}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Interactive Approve / Discard Prompt */}
          {nextAction && (
            <div className="rounded-2xl bg-[#1F1F1F] border border-white/10 p-3.5 animate-swap">
              <div className="text-[11px] text-[#8E8E93] mb-1">
                Repository selected
              </div>
              <div className="text-[12.5px] text-white mb-3 truncate">
                {nextAction.action} {nextAction.detail}?
              </div>
              <div className="text-[11px] text-[#8E8E93] mb-3">
                Mode: Hierarchical RAG
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDecision("approved")}
                  className="h-8 px-3.5 rounded-full bg-white text-[#0A0A0A] text-[12px] font-medium hover:bg-white/90 transition-colors cursor-pointer"
                >
                  Index repo
                </button>
                <button
                  type="button"
                  onClick={() => handleDecision("discarded")}
                  className="h-8 px-3.5 rounded-full bg-[#2A2A2A] text-[#A1A1AA] text-[12px] font-medium hover:text-white transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
