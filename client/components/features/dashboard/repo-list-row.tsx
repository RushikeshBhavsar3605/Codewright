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

interface RepoListRowProps {
  repo: Repository;
  isStartingIndex?: boolean;
  onInspect: (repoId: string) => void;
  onStartIndex: (repoId: string) => void;
  onOpenChat: (repo: Repository) => void;
}

export function RepoListRow({
  repo,
  isStartingIndex = false,
  onInspect,
  onStartIndex,
  onOpenChat,
}: RepoListRowProps) {
  const isReady = repo.indexStatus === "READY";
  const isIndexing = repo.indexStatus === "INDEXING" || isStartingIndex;
  const isFailed = repo.indexStatus === "FAILED" && !isStartingIndex;
  const progress = getRepoProgress(repo);
  const langColor = getLanguageColor(repo.language);

  return (
    <div className="px-5 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-white/[0.025] transition-colors">
      <div className="flex items-start md:items-center gap-3 min-w-0 flex-1">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onInspect(repo.id)}
              className="font-mono text-[13.5px] font-medium text-white hover:text-[#60A5FA] transition-colors truncate cursor-pointer text-left"
            >
              {repo.fullName}
            </button>
            <VisibilityPill isPrivate={repo.isPrivate} />
          </div>

          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 mt-0.5 text-[12px] text-[#8E8E93]">
            <span
              className={`truncate max-w-md ${
                isFailed && repo.errorMessage ? "text-red-300/90" : ""
              }`}
            >
              {isFailed && repo.errorMessage
                ? repo.errorMessage
                : repo.description || "No repository description provided."}
            </span>
            <span className="hidden sm:inline text-white/15">·</span>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#636366] shrink-0 tabular-nums">
              {repo.language && (
                <>
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: langColor }}
                  />
                  <span>{repo.language}</span>
                </>
              )}
              <span>
                {repo.language ? "· " : ""}
                {repo.defaultBranch}
                {repo.filesTotal > 0
                  ? ` · ${repo.filesTotal.toLocaleString()} files`
                  : ""}
                {repo.indexedAt
                  ? ` · ${formatRelativeTime(repo.indexedAt)}`
                  : ""}
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* Right Status & Action Controls */}
      {isIndexing ? (
        <div className="flex items-center gap-3 min-w-[210px] justify-end shrink-0">
          <div className="flex flex-col items-end gap-1">
            <div className="flex items-center gap-2 text-[11px] font-mono">
              <span className="text-[#52D1B8]">
                {getIndexingStageLabel(repo)}
              </span>
              <span className="text-white tabular-nums">{progress}%</span>
            </div>
            <div className="w-40 h-1.5 rounded-full bg-[#262626] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#52D1B8] transition-all duration-300"
                style={{ width: `${Math.max(progress, 8)}%` }}
              />
            </div>
          </div>
        </div>
      ) : isReady ? (
        <div className="flex items-center gap-2 shrink-0">
          <IndexStatusPill status="READY" />
          <button
            type="button"
            onClick={() => onOpenChat(repo)}
            className="h-8 px-3.5 rounded-full bg-white text-[#0A0A0A] text-[12px] font-medium hover:bg-white/90 transition-colors cursor-pointer"
          >
            Open Chat →
          </button>
          <button
            type="button"
            onClick={() => onStartIndex(repo.id)}
            title="Re-index"
            aria-label={`Re-index ${repo.fullName}`}
            className="w-8 h-8 rounded-full border border-white/10 hover:border-white/25 hover:bg-white/[0.05] flex items-center justify-center text-[#8E8E93] hover:text-white transition-colors cursor-pointer"
          >
            <svg
              className="w-3.5 h-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
              <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
              <path d="M16 16h5v5" />
            </svg>
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-2.5 shrink-0">
          <IndexStatusPill status={repo.indexStatus} />
          <button
            type="button"
            onClick={() => onStartIndex(repo.id)}
            className="h-8 px-4 rounded-full bg-white text-[#0A0A0A] text-[12px] font-medium hover:bg-white/90 active:scale-[0.98] transition-all cursor-pointer"
          >
            {isFailed ? "Retry index" : "Index"}
          </button>
        </div>
      )}
    </div>
  );
}
