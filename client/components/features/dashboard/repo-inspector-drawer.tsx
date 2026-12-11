"use client";

import * as React from "react";
import type { Repository } from "@/lib/api";
import { getRepoProgress, useRepository } from "@/hooks/use-repos";
import { SignatureRule } from "@/components/brand/signature-rule";
import {
  formatRelativeTime,
  getIndexingStageLabel,
  getLanguageColor,
} from "@/lib/constants/dashboard";
import {
  IndexStatusPill,
  VisibilityPill,
} from "@/components/features/dashboard/repo-badges";

interface RepoInspectorDrawerProps {
  repoId: string | null;
  fallbackRepo: Repository | null;
  isStartingIndex: boolean;
  onClose: () => void;
  onStartIndex: (repoId: string) => void;
  onOpenChat: (repo: Repository) => void;
  onRemoveIndex?: (repoId: string) => void;
}

export function RepoInspectorDrawer({
  repoId,
  fallbackRepo,
  isStartingIndex,
  onClose,
  onStartIndex,
  onOpenChat,
  onRemoveIndex,
}: RepoInspectorDrawerProps) {
  const { data: liveRepo } = useRepository(repoId ?? "");
  const repo = liveRepo ?? fallbackRepo;

  React.useEffect(() => {
    if (!repoId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [repoId, onClose]);

  if (!repoId || !repo) return null;

  const isReady = repo.indexStatus === "READY";
  const isIndexing = repo.indexStatus === "INDEXING" || isStartingIndex;
  const isFailed = repo.indexStatus === "FAILED" && !isStartingIndex;
  const progress = getRepoProgress(repo);
  const langColor = getLanguageColor(repo.language);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex justify-end"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Inspect ${repo.fullName}`}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md h-full bg-[#121212] border-l border-white/10 p-6 overflow-y-auto flex flex-col justify-between animate-drawer"
      >
        <div className="space-y-5">
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-[11px] font-mono text-[#636366] uppercase tracking-wider mb-1">
                Repository Inspector
              </div>
              <h2 className="text-[17px] font-mono font-semibold text-white break-all">
                {repo.fullName}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close drawer"
              className="p-1.5 rounded-full hover:bg-[#202020] text-[#8E8E93] hover:text-white cursor-pointer"
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <VisibilityPill isPrivate={repo.isPrivate} />
            <IndexStatusPill
              status={isIndexing ? "INDEXING" : repo.indexStatus}
            />
          </div>

          <p className="text-[13px] text-[#8E8E93] leading-relaxed">
            {repo.description || "No repository description provided."}
          </p>

          {isFailed && repo.errorMessage && (
            <div className="rounded-xl bg-[#1F1212] border border-red-500/25 px-3.5 py-2.5 text-[12px] text-red-300">
              {repo.errorMessage}
            </div>
          )}

          <SignatureRule />

          {/* Telemetry Cards */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-[#141414] hairline p-3.5">
              <div className="text-[11px] text-[#636366] mb-1">
                Default Branch
              </div>
              <div className="text-[13px] font-mono text-white truncate">
                {repo.defaultBranch}
              </div>
            </div>
            <div className="rounded-2xl bg-[#141414] hairline p-3.5">
              <div className="text-[11px] text-[#636366] mb-1">
                Index Footprint
              </div>
              <div className="text-[13px] font-mono text-white tabular-nums">
                {repo.filesTotal > 0
                  ? `${repo.filesProcessed.toLocaleString()}/${repo.filesTotal.toLocaleString()} files`
                  : "Not parsed yet"}
              </div>
            </div>
          </div>

          {/* Primary Language & Sync Status */}
          <div className="rounded-2xl bg-[#141414] hairline p-4 space-y-2.5">
            <div className="flex items-center justify-between text-[11.5px]">
              <span className="text-[#8E8E93] font-medium">
                Primary language
              </span>
              <span className="font-mono text-[#636366]">
                {repo.indexedAt
                  ? `Indexed ${formatRelativeTime(repo.indexedAt)}`
                  : "Not indexed"}
              </span>
            </div>
            <div className="w-full h-2 rounded-full overflow-hidden flex bg-[#202020]">
              <div
                style={{
                  width: repo.language ? "100%" : "0%",
                  backgroundColor: langColor,
                }}
              />
            </div>
            <div className="flex items-center justify-between pt-0.5 text-[11.5px] font-mono">
              <span className="inline-flex items-center gap-1.5 text-white/90">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: langColor }}
                />
                <span>{repo.language ?? "Unspecified"}</span>
              </span>
              <span className="text-[#8E8E93] tabular-nums">
                {repo.chunkCount.toLocaleString()} chunks
              </span>
            </div>
          </div>

          {/* External GitHub Link */}
          {repo.htmlUrl && (
            <a
              href={repo.htmlUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between px-4 py-3 rounded-2xl bg-[#141414] hairline hover:border-white/20 text-[12.5px] text-[#A1A1AA] hover:text-white transition-colors"
            >
              <span className="font-mono truncate">View on GitHub</span>
              <span className="font-mono text-[11px] shrink-0">↗</span>
            </a>
          )}
        </div>

        {/* Sticky Drawer Footer Actions */}
        <div className="pt-6 mt-6 border-t border-white/[0.08] space-y-2.5">
          {isIndexing ? (
            <div className="rounded-2xl bg-[#141414] hairline p-3.5 space-y-1.5">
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
          ) : isReady ? (
            <>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenChat(repo);
                }}
                className="w-full h-10 rounded-full bg-white text-[#0A0A0A] text-[13px] font-medium hover:bg-white/90 transition-colors cursor-pointer"
              >
                Open Chat →
              </button>
              <button
                type="button"
                onClick={() => onStartIndex(repo.id)}
                className="w-full h-10 rounded-full border border-white/15 text-white text-[13px] font-medium hover:bg-white/[0.04] transition-colors cursor-pointer"
              >
                Re-index now
              </button>
              {onRemoveIndex && (
                <button
                  type="button"
                  onClick={() => onRemoveIndex(repo.id)}
                  className="w-full h-9 rounded-full text-red-400 hover:bg-red-500/10 text-[12.5px] font-medium transition-colors cursor-pointer"
                >
                  Remove from index
                </button>
              )}
            </>
          ) : (
            <button
              type="button"
              onClick={() => onStartIndex(repo.id)}
              className="w-full h-10 rounded-full bg-white text-[#0A0A0A] text-[13px] font-medium hover:bg-white/90 transition-colors cursor-pointer"
            >
              {isFailed ? "Retry indexing" : "Index now"}
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}
