"use client";

import * as React from "react";
import type { Citation, Repository } from "@/lib/api";
import { useCitationSnippet } from "@/hooks/use-chat";
import { toast } from "@/components/ui/toast";
import {
  buildGitHubPermalink,
  highlightCodeTokens,
} from "@/lib/constants/chat";

interface CitationEvidenceCardProps {
  repo: Repository | undefined;
  citation: Citation;
  onClose: () => void;
  onSelectGraphCitation?: (next: Citation) => void;
}

export function CitationEvidenceCard({
  repo,
  citation,
  onClose,
  onSelectGraphCitation,
}: CitationEvidenceCardProps) {
  const inlineLines = React.useMemo(
    () => (citation.snippet ? citation.snippet.split("\n") : null),
    [citation.snippet],
  );

  const { data: fetchedSnippet, isLoading } = useCitationSnippet(
    repo?.id ?? "",
    citation.filePath,
    citation.startLine,
    citation.endLine,
    !inlineLines,
  );

  const lines = inlineLines ?? fetchedSnippet?.lines ?? null;
  const startLine = fetchedSnippet?.startLine ?? citation.startLine ?? 1;
  const endLine = fetchedSnippet?.endLine ?? citation.endLine;
  const sha = citation.commitSha ?? fetchedSnippet?.commitSha ?? null;
  const branch = fetchedSnippet?.branch ?? repo?.defaultBranch ?? "main";
  const highlightSet = React.useMemo(
    () =>
      new Set(citation.highlightLines ?? fetchedSnippet?.highlightLines ?? []),
    [citation.highlightLines, fetchedSnippet?.highlightLines],
  );
  const callers = citation.callers ?? fetchedSnippet?.callers ?? [];
  const callees = citation.callees ?? fetchedSnippet?.callees ?? [];

  const lineRangeLabel =
    citation.startLine != null
      ? endLine != null && endLine !== citation.startLine
        ? `L${citation.startLine}-${endLine}`
        : `L${citation.startLine}`
      : null;

  const permalink = repo ? buildGitHubPermalink(repo, citation) : null;

  const handleCopyPermalink = async () => {
    if (!permalink) return;
    try {
      await navigator.clipboard.writeText(permalink);
      toast.add({
        title: "Copied",
        description: "Commit-pinned permalink copied.",
        type: "success",
      });
    } catch {
      toast.add({
        title: "Copy failed",
        description: "Could not access clipboard.",
        type: "error",
      });
    }
  };

  return (
    <div className="rounded-2xl bg-[#FAFAFB] dark:bg-[#111111] border border-black/[0.1] dark:border-white/[0.12] overflow-hidden animate-swap">
      {/* Evidence Card Header */}
      <div className="px-3.5 py-2.5 bg-[#F3F3F5] dark:bg-[#161616] border-b border-black/[0.08] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0 font-mono text-[12px]">
          <span className="text-[#2563EB] dark:text-[#60A5FA] truncate">
            {citation.filePath}
          </span>
          {lineRangeLabel && (
            <span className="px-1.5 py-0.5 rounded bg-black/[0.06] dark:bg-[#202020] text-[10.5px] text-[#636366] dark:text-[#8E8E93] tabular-nums">
              {lineRangeLabel}
            </span>
          )}
          <span className="px-1.5 py-0.5 rounded bg-black/[0.06] dark:bg-[#202020] text-[10.5px] text-[#636366] dark:text-[#8E8E93]">
            {branch}
            {sha ? ` @${sha.slice(0, 7)}` : ""}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {permalink && (
            <>
              <button
                type="button"
                onClick={handleCopyPermalink}
                className="px-2.5 py-1 rounded-full bg-white hover:bg-[#EAEAEF] dark:bg-[#202020] dark:hover:bg-[#2A2A2A] hairline text-[11px] text-[#111111] dark:text-white/90 transition-colors cursor-pointer"
              >
                Copy permalink
              </button>
              <a
                href={permalink}
                target="_blank"
                rel="noreferrer"
                className="px-2.5 py-1 rounded-full bg-white hover:bg-[#EAEAEF] dark:bg-[#202020] dark:hover:bg-[#2A2A2A] hairline text-[11px] text-[#111111] dark:text-white/90 transition-colors"
              >
                GitHub ↗
              </a>
            </>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close code evidence"
            className="p-1 rounded-full hover:bg-black/[0.06] dark:hover:bg-[#242424] text-[#636366] hover:text-[#111111] dark:text-[#8E8E93] dark:hover:text-white cursor-pointer"
          >
            <svg
              className="w-3.5 h-3.5"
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
      </div>

      {/* Numbered Syntax-Highlighted Source Lines or Graceful Fallback */}
      {isLoading ? (
        <div className="p-4 space-y-2 animate-pulse">
          <div className="h-3 w-3/4 rounded bg-black/[0.06] dark:bg-white/[0.06]" />
          <div className="h-3 w-2/3 rounded bg-black/[0.06] dark:bg-white/[0.06]" />
          <div className="h-3 w-5/6 rounded bg-black/[0.06] dark:bg-white/[0.06]" />
        </div>
      ) : lines && lines.length > 0 ? (
        <div className="py-2.5 font-mono text-[12px] leading-relaxed overflow-x-auto max-h-72">
          {lines.map((line, idx) => {
            const lineNo = startLine + idx;
            const isHighlighted = highlightSet.has(lineNo);
            return (
              <div
                key={lineNo}
                className={`flex px-3 py-0.5 ${
                  isHighlighted
                    ? "bg-[#2563EB]/[0.08] dark:bg-[#60A5FA]/[0.09] border-l-2 border-[#2563EB] dark:border-[#60A5FA]"
                    : "border-l-2 border-transparent"
                }`}
              >
                <span className="w-9 shrink-0 select-none text-right pr-3 text-[#8E8E93] dark:text-[#636366] tabular-nums">
                  {lineNo}
                </span>
                <span
                  className="whitespace-pre text-[#18181B] dark:text-[#D4D4D8]"
                  dangerouslySetInnerHTML={{
                    __html: highlightCodeTokens(line),
                  }}
                />
              </div>
            );
          })}
        </div>
      ) : (
        <div className="px-4 py-3.5 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#636366] dark:text-[#8E8E93]">
          <span>
            Pinned to{" "}
            <code className="font-mono text-[#111111] dark:text-white">
              {citation.filePath}
              {lineRangeLabel ? ` (${lineRangeLabel})` : ""}
            </code>
            {citation.language ? ` · ${citation.language}` : ""}
          </span>
          <span className="text-[11px] font-mono text-[#8E8E93] dark:text-[#636366]">
            Inline lines appear once snippet API is enabled
          </span>
        </div>
      )}

      {/* Optional AST Callers / Callees Graph Bar */}
      {(callers.length > 0 || callees.length > 0) && (
        <div className="px-3.5 py-2.5 bg-[#F4F4F6] dark:bg-[#141414] border-t border-black/[0.06] dark:border-white/[0.06] flex flex-wrap items-center gap-2 text-[11px] font-mono">
          {callers.length > 0 && (
            <>
              <span className="text-[#8E8E93] dark:text-[#636366]">
                Callers:
              </span>
              {callers.map((edge) => (
                <button
                  key={edge.label}
                  type="button"
                  onClick={() =>
                    onSelectGraphCitation?.({
                      filePath: edge.filePath,
                      startLine: edge.startLine ?? null,
                      endLine: edge.endLine ?? null,
                      language: citation.language,
                    })
                  }
                  className="px-2 py-0.5 rounded-full bg-white hover:bg-[#EAEAEF] dark:bg-[#1E1E1E] dark:hover:bg-[#262626] hairline-subtle text-[#52525B] hover:text-[#111111] dark:text-[#A1A1AA] dark:hover:text-white transition-colors cursor-pointer"
                >
                  {edge.label}
                </button>
              ))}
            </>
          )}
          {callees.length > 0 && (
            <>
              <span className="text-[#8E8E93] dark:text-[#636366] ml-1">
                Callees:
              </span>
              {callees.map((edge) => (
                <button
                  key={edge.label}
                  type="button"
                  onClick={() =>
                    onSelectGraphCitation?.({
                      filePath: edge.filePath,
                      startLine: edge.startLine ?? null,
                      endLine: edge.endLine ?? null,
                      language: citation.language,
                    })
                  }
                  className="px-2 py-0.5 rounded-full bg-white hover:bg-[#EAEAEF] dark:bg-[#1E1E1E] dark:hover:bg-[#262626] hairline-subtle text-[#0F766E] dark:text-[#52D1B8] hover:text-[#111111] dark:hover:text-white transition-colors cursor-pointer"
                >
                  {edge.label}
                </button>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}
