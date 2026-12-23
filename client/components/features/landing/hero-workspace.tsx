"use client";

import * as React from "react";
import { useLandingModals } from "@/components/features/landing/landing-modals";

const MODES = [
  { name: "Basic RAG", icon: "M8 5h8M8 9h5M8 13h8M8 17h5" },
  { name: "Hierarchical", icon: "M12 4v5M7 9h10M7 9v4M17 9v4M7 13h10" },
  { name: "Repo Chat", icon: "M5 6h14v10H9l-4 3V6Z" },
];

const THREADS = [
  ["auth-middleware", "How JWT tokens are checked..."],
  ["payment-api", "Trace retry TTL handling..."],
  ["notes-web", "Explain folder layout..."],
];

export function HeroWorkspace() {
  const { openOAuth, showToast } = useLandingModals();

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
            index them with Basic or Hierarchical RAG, and ask grounded
            questions directly in the browser.
          </p>
        </div>
      </div>

      <div className="rounded-[24px] bg-[#141414] hairline overflow-hidden shadow-[0_30px_90px_rgba(0,0,0,0.65)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[540px]">
          <aside className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-white/[0.07] p-4 sm:p-5 flex flex-col">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2" aria-hidden="true">
                <span className="w-3 h-3 rounded-full bg-[#FF5F56]" />
                <span className="w-3 h-3 rounded-full bg-[#FFBD2E]" />
                <span className="w-3 h-3 rounded-full bg-[#27C93F]" />
              </div>
              <span className="text-[11.5px] text-[#636366] font-mono">
                payment-api
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 mb-5">
              {MODES.map((mode, idx) => (
                <button
                  key={mode.name}
                  type="button"
                  onClick={() => showToast(`${mode.name} selected`)}
                  className={`flex flex-col items-center gap-2 p-3 rounded-2xl transition-all cursor-pointer ${idx === 1 ? "bg-[#222222] border border-white/12" : "bg-transparent border border-transparent hover:bg-white/[0.03]"}`}
                >
                  <svg
                    className="w-5 h-5 text-[#A1A1AA]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.5}
                  >
                    <path d={mode.icon} />
                  </svg>
                  <span className="text-[10.5px] font-medium text-white truncate max-w-full">
                    {mode.name}
                  </span>
                </button>
              ))}
            </div>
            <div className="space-y-1">
              {THREADS.map(([repo, preview]) => (
                <button
                  key={repo}
                  type="button"
                  onClick={() => showToast(`Opened ${repo}`)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-left border border-transparent hover:bg-white/[0.03] cursor-pointer"
                >
                  <span className="w-8 h-8 rounded-full bg-[#202020] border border-white/10 flex items-center justify-center text-[11px] font-mono text-[#A1A1AA]">
                    {repo.slice(0, 2)}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[13px] font-medium text-white truncate">
                      {repo}
                    </div>
                    <div className="text-[12px] text-[#636366] truncate">
                      {preview}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </aside>

          <div className="lg:col-span-8 p-4 sm:p-6 flex flex-col justify-between bg-[#121212]">
            <div>
              <div className="flex items-center justify-between mb-6">
                <div className="w-14 hidden sm:block" />
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1E1E1E] hairline text-[12.5px] font-medium text-white">
                  payment-api · Hierarchical RAG
                </div>
                <button
                  type="button"
                  onClick={() => showToast("Started a new chat")}
                  className="px-3.5 py-1.5 rounded-full bg-[#1E1E1E] hairline text-[12px] text-[#A1A1AA] hover:text-white transition-colors cursor-pointer"
                >
                  New chat
                </button>
              </div>
              <div className="space-y-4">
                <div className="text-center text-[11px] text-[#636366]">
                  Friday 7:48 AM
                </div>
                <div className="flex justify-end">
                  <div className="max-w-[82%] rounded-full bg-white text-[#0A0A0A] px-4 py-2 text-[13.5px] font-medium leading-snug">
                    where is the redis lock kept atomic?
                  </div>
                </div>
                <div className="flex justify-start">
                  <div className="max-w-[88%] rounded-2xl bg-[#1F1F1F] hairline-subtle px-4 py-3 text-[13.5px] text-[#E5E5EA] leading-[1.58]">
                    SET NX EX is used in{" "}
                    <span className="font-mono text-[#60A5FA]">
                      store/redis_lock.go
                    </span>{" "}
                    (lines 18–31) inside AcquireIdempotencyLock().
                  </div>
                </div>
                <div className="flex justify-start">
                  <div className="max-w-[88%] rounded-2xl bg-[#1F1F1F] hairline-subtle px-4 py-3 space-y-1.5 text-[12.5px] text-[#D4D4D8] font-mono">
                    <div className="flex items-start gap-2">
                      <span className="text-[#22C55E]">✓</span>
                      <span>
                        payment-api → 142 files indexed (Hierarchical RAG)
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="text-[#22C55E]">✓</span>
                      <span>Context retrieved → 3 relevant chunks matched</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-5 rounded-2xl bg-[#1A1A1A] border border-white/10 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-medium text-[#8E8E93] mb-0.5">
                    Hierarchical RAG active
                  </div>
                  <p className="text-[13px] text-[#D4D4D8]">
                    Grounded in indexed repo chunks
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => showToast("Ready for a follow-up")}
                  className="h-8 px-4 rounded-full bg-white text-[#0A0A0A] text-[12.5px] font-medium hover:bg-white/90 transition-colors cursor-pointer"
                >
                  Ask a follow-up
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
