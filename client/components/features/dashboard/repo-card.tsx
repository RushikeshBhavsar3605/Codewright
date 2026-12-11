"use client";

import type { Repository } from "@/lib/api";
import { getRepoProgress } from "@/hooks/use-repos";
import {
  formatRelativeTime,
  getIndexingStageLabel,
  getLanguageColor,
} from "@/lib/constants/dashboard";
import {
  IndexStatusPill,
  VisibilityPill,
} from "@/components/features/dashboard/repo-badges";

interface RepoCardProps {
  repo: Repository;
  isPromoted?: boolean;
  isStartingIndex?: boolean;
  onInspect: (repoId: string) => void;
  onStartIndex: (repoId: string) => void;
  onOpenChat: (repo: Repository) => void;
}

export function RepoCard({
  repo,
  isPromoted = false,
  isStartingIndex = false,
  onInspect,
  onStartIndex,
  onOpenChat,
}: RepoCardProps) {
  const isReady = repo.indexStatus === "READY";
  const isIndexing = repo.indexStatus === "INDEXING" || isStartingIndex;
  const isFailed = repo.indexStatus === "FAILED" && !isStartingIndex;
  const progress = getRepoProgress(repo);
  const langColor = getLanguageColor(repo.language);

  return (
    <article
      className={`rounded-[22px] bg-[#141414] hairline hover:border-white/15 p-5 flex flex-col justify-between transition-colors ${
        isPromoted ? "animate-promote" : ""
      }`}
    >
      <div>
        {/* Top Row */}
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => onInspect(repo.id)}
              className="font-mono text-[13.5px] font-medium text-white hover:text-[#60A5FA] transition-colors truncate cursor-pointer text-left"
            >
              {repo.fullName}
            </button>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <VisibilityPill isPrivate={repo.isPrivate} />
            <IndexStatusPill
              status={isIndexing ? "INDEXING" : repo.indexStatus}
            />
          </div>
        </div>

        {/* Description, Error, or Live Indexing Progress Bar */}
        {isIndexing ? (
          <div className="mt-3 space-y-1.5">
            <div className="flex items-center justify-between text-[11.5px] font-mono">
              <span className="text-[#52D1B8] truncate pr-2">
                {getIndexingStageLabel(repo)}
              </span>
              <span className="text-white tabular-nums shrink-0">
                {progress}%
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[#262626] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#52D1B8] transition-all duration-300"
                style={{ width: `${Math.max(progress, 8)}%` }}
              />
            </div>
          </div>
        ) : isFailed && repo.errorMessage ? (
          <p className="text-[12.5px] text-red-300/90 truncate mt-2.5">
            {repo.errorMessage}
          </p>
        ) : (
          <p className="text-[12.5px] text-[#8E8E93] truncate mt-2.5">
            {repo.description || "No repository description provided."}
          </p>
        )}

        {/* Metadata Row */}
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11.5px] font-mono text-[#636366] tabular-nums mt-3">
          {repo.language && (
            <span className="inline-flex items-center gap-1.5 text-[#8E8E93]">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: langColor }}
              />
              <span>{repo.language}</span>
            </span>
          )}
          <span>{repo.defaultBranch}</span>
          {isReady && repo.chunkCount > 0 && (
            <span>{repo.chunkCount.toLocaleString()} chunks</span>
          )}
          {repo.indexedAt && <span>{formatRelativeTime(repo.indexedAt)}</span>}
        </div>
      </div>

      {/* Footer Action Row */}
      <div className="border-t border-white/[0.06] pt-3.5 mt-4 flex items-center justify-between gap-2">
        <span className="text-[11px] font-mono text-[#636366] tabular-nums">
          {repo.filesTotal > 0
            ? `${repo.filesTotal.toLocaleString()} files`
            : isReady
              ? `${repo.chunkCount.toLocaleString()} chunks`
              : "Ready to index"}
        </span>

        {isIndexing ? (
          <span className="text-[11.5px] font-mono text-[#636366]">
            AST pipeline running...
          </span>
        ) : isReady ? (
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onOpenChat(repo)}
              className="h-8 px-3.5 rounded-full bg-white text-[#0A0A0A] text-[12px] font-medium hover:bg-white/90 active:scale-[0.98] transition-all cursor-pointer"
            >
              Open Chat →
            </button>
            <button
              type="button"
              onClick={() => onStartIndex(repo.id)}
              className="h-8 px-3 rounded-full border border-white/12 hover:border-white/25 hover:bg-white/[0.04] text-[12px] text-[#A1A1AA] hover:text-white transition-colors cursor-pointer"
            >
              Re-index
            </button>
            <button
              type="button"
              onClick={() => onInspect(repo.id)}
              title="Inspect repository"
              aria-label={`Inspect ${repo.fullName}`}
              className="w-8 h-8 rounded-full border border-white/10 hover:border-white/25 hover:bg-white/[0.04] flex items-center justify-center text-[#8E8E93] hover:text-white transition-colors cursor-pointer"
            >
              <svg
                className="w-3.5 h-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onStartIndex(repo.id)}
              className="h-8 px-4 rounded-full bg-white text-[#0A0A0A] text-[12px] font-medium hover:bg-white/90 active:scale-[0.98] transition-all cursor-pointer"
            >
              {isFailed ? "Retry index" : "Index"}
            </button>
            <button
              type="button"
              onClick={() => onInspect(repo.id)}
              title="Inspect repository"
              aria-label={`Inspect ${repo.fullName}`}
              className="w-8 h-8 rounded-full border border-white/10 hover:border-white/25 hover:bg-white/[0.04] flex items-center justify-center text-[#8E8E93] hover:text-white transition-colors cursor-pointer"
            >
              <svg
                className="w-3.5 h-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
