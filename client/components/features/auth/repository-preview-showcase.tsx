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

  return (
    <section className="lg:col-span-7 w-full">
      <div className="rounded-[28px] bg-[#141414] hairline p-5 sm:p-7">
        <div
          className="grid grid-cols-3 gap-2 sm:gap-2.5 mb-5"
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
                className={`group flex flex-col items-center gap-2 p-2.5 sm:p-3 rounded-2xl transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#202020] border border-white/15"
                    : "bg-transparent border border-transparent hover:bg-white/[0.03]"
                }`}
              >
                <svg
                  className="w-9 h-9 sm:w-10 sm:h-10 text-[#A1A1AA]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d={repo.icon} />
                </svg>
                <span
                  className={`text-[11px] font-medium truncate max-w-full ${
                    isActive
                      ? "text-white"
                      : "text-[#8E8E93] group-hover:text-white/80"
                  }`}
                >
                  {repo.name}
                </span>
              </button>
            );
          })}
        </div>

        <div className="rounded-2xl bg-[#1A1A1A] hairline-subtle p-4 sm:p-5 mb-4">
          <div className="flex justify-center mb-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#242424] hairline text-[12px] font-medium text-white">
              <svg
                className="w-4 h-4 text-[#A1A1AA]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.5}
                aria-hidden="true"
              >
                <path d="M5 5h14v14H5zM8 9h8M8 12h5M8 15h8" />
              </svg>
              <span>
                {activeRepo.name} · {activeRepo.branch}
              </span>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex justify-end animate-swap">
              <div className="relative max-w-[85%] rounded-full bg-white text-[#0A0A0A] px-4 py-2 text-[13px] font-medium leading-snug">
                {activeRepo.question}
              </div>
            </div>

            <div className="text-center text-[11px] text-[#636366]">
              Today 10:12 AM
            </div>

            <div className="flex justify-start animate-swap">
              <div className="max-w-[92%] rounded-2xl bg-[#242424] hairline-subtle px-4 py-3 text-[13px] text-[#E5E5EA] leading-[1.58]">
                {activeRepo.answer}
              </div>
            </div>
          </div>
        </div>

        <div className="relative pb-10 sm:pb-8">
          <div className="rounded-2xl bg-[#1A1A1A] hairline-subtle p-4 sm:p-5">
            <div className="text-[11.5px] text-[#636366] mb-3.5">
              Your repositories · indexed on demand
            </div>

            <div className="divide-y divide-white/[0.06]">
              {PREVIEW_REPOSITORIES.map((repo) => (
                <div
                  key={repo.name}
                  className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0"
                >
                  <span className="text-[13px] font-mono text-white/90">
                    {repo.name}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-md bg-[#262626] text-[11px] font-medium text-[#A1A1AA]">
                    {repo.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="absolute right-3 sm:right-5 bottom-0 max-w-[300px] sm:max-w-[320px] rounded-2xl bg-[#222222] border border-white/[0.12] px-4 py-3 shadow-[0_14px_34px_rgba(0,0,0,0.65)]">
            <div className="flex items-start gap-2.5">
              <svg
                className="w-5 h-5 mt-0.5 shrink-0 text-[#A1A1AA]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.5}
                aria-hidden="true"
              >
                <path d="M12 4v5M7 9h10M7 9v4M17 9v4M7 13h10" />
              </svg>
              <div className="min-w-0">
                <div className="text-[12.5px] font-medium text-white leading-tight mb-1">
                  Context retrieved
                </div>
                <p className="text-[12px] text-[#8E8E93] leading-snug">
                  {activeRepo.status === "Indexed"
                    ? `3 relevant chunks matched in ${activeRepo.name}.`
                    : `Index ${activeRepo.name} to retrieve relevant chunks.`}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
