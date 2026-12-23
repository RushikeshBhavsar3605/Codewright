"use client";

import * as React from "react";
import {
  PREVIEW_REPOSITORIES,
  type PreviewRepoName,
} from "@/lib/constants/login-preview";

export function RepositoryPreviewShowcase() {
  const [activeRepoName, setActiveRepoName] =
    React.useState<PreviewRepoName>("payment-api");
  const activeRepo =
    PREVIEW_REPOSITORIES.find((repo) => repo.name === activeRepoName) ??
    PREVIEW_REPOSITORIES[0];

  const isIndexed = activeRepo.status === "Indexed";

  return (
    <section className="lg:col-span-7 w-full">
      <div className="rounded-[28px] bg-[#141414] hairline p-4 sm:p-6">
        {/* Compact Repo Tab Strip */}
        <div
          className="flex flex-wrap items-center gap-2 mb-4"
          role="tablist"
          aria-label="Choose a repository preview"
        >
          {PREVIEW_REPOSITORIES.map((repo) => {
            const isActive = repo.name === activeRepoName;
            return (
              <button
                key={repo.name}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveRepoName(repo.name)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-mono transition-all cursor-pointer border ${
                  isActive
                    ? "bg-[#1E1E1E] border-white/15 text-white"
                    : "bg-transparent border-white/[0.06] text-[#8E8E93] hover:text-white hover:bg-white/[0.03]"
                }`}
              >
                <span
                  className={isActive ? "text-[#60A5FA]" : "text-[#52525B]"}
                >
                  @
                </span>
                <span>{repo.name}</span>
              </button>
            );
          })}
        </div>

        {/* Chat Preview matching actual Codewright chat UI */}
        <div className="rounded-2xl bg-[#0A0A0A] border border-white/[0.08] p-4 sm:p-5 mb-4">
          <div className="relative flex items-center justify-between border-b border-white/[0.07] pb-3 mb-4">
            <span className="absolute bottom-0 left-0 w-3.5 h-[2px] bg-white/80" />
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#141414] border border-white/[0.09] text-[12px] font-mono text-white">
              <span className="text-[#60A5FA]">@</span>
              <span>
                {activeRepo.owner}/{activeRepo.name}
              </span>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                isIndexed
                  ? "bg-[#22C55E]/10 border-[#22C55E]/25 text-[#4ADE80]"
                  : "bg-white/[0.04] border-white/[0.08] text-[#8E8E93]"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isIndexed ? "bg-[#22C55E]" : "bg-[#636366]"
                }`}
              />
              {activeRepo.status}
            </span>
          </div>

          <div key={activeRepo.name} className="space-y-4 animate-swap">
            {/* Dark User Bubble */}
            <div className="flex justify-end">
              <div className="max-w-[86%] rounded-2xl bg-[#161616] border border-white/[0.09] px-3.5 py-2 text-[12.5px] text-[#E5E5EA] leading-snug">
                {activeRepo.question}
              </div>
            </div>

            {/* Frameless Assistant Reply */}
            <div className="space-y-3 text-[13px] text-[#D4D4D8] leading-[1.6]">
              <p>
                {activeRepo.fileRef && (
                  <>
                    From{" "}
                    <code className="px-1.5 py-0.5 rounded bg-white/[0.07] border border-white/[0.06] font-mono text-[11.5px] text-[#E5E5EA]">
                      {activeRepo.fileRef}
                    </code>
                    :{" "}
                  </>
                )}
                {activeRepo.answer}
              </p>

              {activeRepo.snippet && (
                <div className="rounded-xl bg-[#111111] border border-white/[0.08] overflow-hidden">
                  <div className="px-3 py-1.5 border-b border-white/[0.06] text-[11px] font-mono text-[#71717A]">
                    {activeRepo.snippet.lang}
                  </div>
                  <pre className="p-3 text-[11.5px] font-mono text-[#D4D4D8] leading-[1.6] overflow-x-auto">
                    <code>
                      {activeRepo.snippet.lines.map((line, idx) => (
                        <div key={idx} className="flex gap-3">
                          <span className="text-[#52525B] select-none w-2.5 text-right">
                            {idx + 1}
                          </span>
                          <span>{line}</span>
                        </div>
                      ))}
                    </code>
                  </pre>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Composer Pill */}
          <div className="mt-5 flex items-center justify-between gap-2 rounded-full bg-[#141414] border border-white/[0.09] pl-3.5 pr-1.5 py-1.5">
            <span className="text-[12px] text-[#636366] truncate">
              Ask about {activeRepo.owner}/{activeRepo.name}...
            </span>
            <span
              className="w-7 h-7 rounded-full bg-[#52525B]/60 text-[#0A0A0A] flex items-center justify-center shrink-0"
              aria-hidden="true"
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
            </span>
          </div>
        </div>

        {/* Repository Status Strip */}
        <div className="rounded-2xl bg-[#111111] border border-white/[0.07] p-4">
          <div className="text-[11.5px] text-[#71717A] mb-3">
            Your repositories · indexed on demand
          </div>

          <div className="divide-y divide-white/[0.06]">
            {PREVIEW_REPOSITORIES.map((repo) => {
              const rowActive = repo.name === activeRepoName;
              const rowIndexed = repo.status === "Indexed";
              return (
                <button
                  key={repo.name}
                  type="button"
                  onClick={() => setActiveRepoName(repo.name)}
                  className="w-full flex items-center justify-between py-2.5 first:pt-0 last:pb-0 text-left hover:opacity-100 transition-opacity cursor-pointer"
                >
                  <span
                    className={`text-[12.5px] font-mono ${
                      rowActive ? "text-white" : "text-[#A1A1AA]"
                    }`}
                  >
                    {repo.owner}/{repo.name}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                      rowIndexed
                        ? "bg-[#22C55E]/10 border-[#22C55E]/25 text-[#4ADE80]"
                        : "bg-white/[0.04] border-white/[0.08] text-[#8E8E93]"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        rowIndexed ? "bg-[#22C55E]" : "bg-[#636366]"
                      }`}
                    />
                    {repo.status}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
