"use client";

import * as React from "react";
import type {
  ChatMessage,
  Citation,
  Repository,
  ToolCallTrace,
} from "@/lib/api";
import { toast } from "@/components/ui/toast";
import { formatCitationKey } from "@/lib/constants/chat";
import { CitationEvidenceCard } from "@/components/features/chat/citation-evidence-card";
import { MarkdownRenderer } from "@/components/features/chat/markdown-renderer";

interface ChatMessageItemProps {
  message: ChatMessage;
  repo: Repository | undefined;
}

export function ChatMessageItem({ message, repo }: ChatMessageItemProps) {
  const [traceOpen, setTraceOpen] = React.useState(false);
  const [activeCitation, setActiveCitation] = React.useState<Citation | null>(
    null,
  );

  if (message.role === "USER") {
    return (
      <div className="flex justify-end animate-swap">
        <div className="max-w-[78%] bg-[#EFEFF2] dark:bg-[#1E1E21] border border-black/[0.08] dark:border-white/[0.09] text-[#111111] dark:text-[#ECECEF] rounded-[20px] rounded-br-[6px] px-4 py-2.5 text-[14px] leading-[1.55] shadow-[0_1px_4px_rgba(0,0,0,0.05)] dark:shadow-[0_2px_10px_rgba(0,0,0,0.28)] whitespace-pre-wrap">
          {message.content}
        </div>
      </div>
    );
  }

  const tools: ToolCallTrace[] = message.toolCalls ?? [];
  const elapsedLabel =
    message.reasoningElapsedMs != null
      ? `${(message.reasoningElapsedMs / 1000).toFixed(1)}s`
      : null;

  const handleToggleCitation = (citation: Citation) => {
    const key = formatCitationKey(citation);
    setActiveCitation((prev) =>
      prev && formatCitationKey(prev) === key ? null : citation,
    );
  };

  const handleCopyAnswer = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      toast.add({
        title: "Copied",
        description: "Answer copied to clipboard.",
        type: "success",
      });
    } catch {
      // ignore
    }
  };

  return (
    <article className="space-y-3 animate-swap">
      {(tools.length > 0 || elapsedLabel) && (
        <div className="rounded-2xl bg-white dark:bg-[#141414] hairline overflow-hidden">
          <button
            type="button"
            disabled={tools.length === 0}
            onClick={() => setTraceOpen((prev) => !prev)}
            className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-[12px] hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors cursor-pointer disabled:cursor-default"
          >
            <span className="text-[#636366] dark:text-[#8E8E93] font-mono tabular-nums">
              {elapsedLabel ? `Reasoned for ${elapsedLabel}` : "AST lookup"}
              {tools.length > 0
                ? ` · ${tools.length} ${tools.length === 1 ? "AST call" : "AST calls"}`
                : ""}
            </span>
            {tools.length > 0 && (
              <svg
                className={`w-3.5 h-3.5 text-[#636366] dark:text-[#8E8E93] transition-transform ${
                  traceOpen ? "rotate-180" : ""
                }`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            )}
          </button>

          {traceOpen && tools.length > 0 && (
            <div className="px-3.5 pb-3.5 pt-2 border-t border-black/[0.06] dark:border-white/[0.06] space-y-2.5 animate-swap">
              {tools.map((t, idx) => (
                <div
                  key={`${t.name}-${idx}`}
                  className="rounded-xl bg-[#F5F5F7] dark:bg-[#0E0E0E] hairline-subtle p-2.5 font-mono text-[11px] space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#0F766E] dark:text-[#52D1B8] font-medium">
                      {t.name}
                    </span>
                    {t.ms != null && (
                      <span className="text-[#8E8E93] dark:text-[#636366] tabular-nums">
                        {t.ms}ms
                      </span>
                    )}
                  </div>
                  {t.args && (
                    <div className="text-[#636366] dark:text-[#8E8E93] overflow-x-auto">
                      args: {JSON.stringify(t.args)}
                    </div>
                  )}
                  {t.result && (
                    <div className="text-[#227A52] dark:text-[#75C49E] overflow-x-auto">
                      result:{" "}
                      {typeof t.result === "string"
                        ? t.result
                        : JSON.stringify(t.result)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <MarkdownRenderer content={message.content} />

      <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.06] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {message.citations.map((cite) => {
            const key = formatCitationKey(cite);
            const isSelected =
              activeCitation != null &&
              formatCitationKey(activeCitation) === key;

            return (
              <button
                key={key}
                type="button"
                onClick={() => handleToggleCitation(cite)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[11px] border transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-[#2563EB]/10 border-[#2563EB]/35 text-[#1D4ED8] dark:bg-[#60A5FA]/15 dark:border-[#60A5FA]/40 dark:text-[#93C5FD]"
                    : "bg-white hover:bg-[#F3F3F5] border-black/10 text-[#2563EB] dark:bg-[#141414] dark:hover:bg-[#1A1A1A] dark:border-white/[0.08] dark:text-[#60A5FA]"
                }`}
              >
                <span>{key}</span>
                {cite.commitSha && (
                  <span className="text-[#8E8E93] dark:text-[#636366]">
                    @{cite.commitSha.slice(0, 7)}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleCopyAnswer}
          className="h-7 px-2.5 rounded-full hover:bg-black/[0.05] dark:hover:bg-[#1A1A1A] text-[11.5px] text-[#636366] hover:text-[#111111] dark:text-[#8E8E93] dark:hover:text-white inline-flex items-center gap-1 transition-colors cursor-pointer"
        >
          <svg
            className="w-3.5 h-3.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
          >
            <rect x="9" y="9" width="13" height="13" rx="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
          <span>Copy</span>
        </button>
      </div>

      {activeCitation && (
        <CitationEvidenceCard
          repo={repo}
          citation={activeCitation}
          onClose={() => setActiveCitation(null)}
          onSelectGraphCitation={(next) => setActiveCitation(next)}
        />
      )}
    </article>
  );
}
