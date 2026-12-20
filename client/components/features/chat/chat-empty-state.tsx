"use client";

import type { Repository } from "@/lib/api";
import { BotMascot } from "@/components/brand/bot-mascot";
import { getStarterPromptsForRepo } from "@/lib/constants/chat";

interface ChatEmptyStateProps {
  repo: Repository | undefined;
  repoFiles: string[];
  onPickFile: (filePath: string) => void;
  onSendStarter: (prompt: string) => void;
}

const EMPTY_MASCOTS = ["index", "citation", "graph"] as const;

export function ChatEmptyState({
  repo,
  repoFiles,
  onPickFile,
  onSendStarter,
}: ChatEmptyStateProps) {
  const starters = getStarterPromptsForRepo(repo);
  const visibleFiles = repoFiles.slice(0, 6);

  return (
    <div className="flex-1 flex flex-col items-center justify-center py-10 animate-swap">
      {/* 3 Geometric Bot Mascots */}
      <div className="flex items-center -space-x-2 mb-6" aria-hidden="true">
        {EMPTY_MASCOTS.map((botId) => (
          <div
            key={botId}
            className="mascot-badge w-10 h-10 rounded-full ring-2 ring-[#FAFAFA] dark:ring-[#0A0A0A] flex items-center justify-center"
          >
            <BotMascot botId={botId} className="w-10 h-10" />
          </div>
        ))}
      </div>

      <h1 className="text-[28px] sm:text-[34px] font-semibold tracking-tight text-[#111111] dark:text-white text-center leading-tight">
        Chat with your indexed codebase.
      </h1>

      <p className="text-[14px] text-[#636366] dark:text-[#8E8E93] text-center max-w-lg mx-auto mt-3 leading-relaxed">
        Every answer runs live AST symbol lookup and pins claims to exact Git
        commit SHAs and line ranges.
      </p>

      {/* Progressive File Chips (renders automatically once GET /api/repos/{id}/files is implemented) */}
      {visibleFiles.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-2 mt-7 max-w-[640px]">
          {visibleFiles.map((file) => (
            <button
              key={file}
              type="button"
              onClick={() => onPickFile(file)}
              className="px-3.5 py-1.5 rounded-full font-mono text-[12px] bg-white hover:bg-[#F3F3F5] dark:bg-[#141414] dark:hover:bg-[#1A1A1A] hairline hover:border-black/20 dark:hover:border-white/20 text-[#52525B] hover:text-[#111111] dark:text-[#8E8E93] dark:hover:text-white transition-colors cursor-pointer"
            >
              {file}
            </button>
          ))}
        </div>
      )}

      {/* 2 Starter Prompt Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 w-full max-w-[740px] mx-auto mt-9">
        {starters.map((starter) => (
          <button
            key={starter.category}
            type="button"
            onClick={() => onSendStarter(starter.prompt)}
            className="rounded-2xl bg-white hover:bg-[#F4F4F6] dark:bg-[#141414] dark:hover:bg-[#181818] hairline hover:border-black/20 dark:hover:border-white/20 px-5 py-6 text-center transition-all cursor-pointer"
          >
            <div className="text-[12px] text-[#636366] dark:text-[#8E8E93]">
              {starter.category}
            </div>
            <div className="text-[13.5px] font-medium text-[#111111] dark:text-white mt-1.5 leading-snug">
              {starter.prompt}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
