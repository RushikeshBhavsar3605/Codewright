"use client";

import * as React from "react";
import type { Repository } from "@/lib/api";
import { SignatureRule } from "@/components/brand/signature-rule";
import { getLanguageColor } from "@/lib/constants/dashboard";

interface ChatHeaderProps {
  activeRepo: Repository | undefined;
  indexedRepos: Repository[];
  isSidebarOpen: boolean;
  onSwitchRepo: (repo: Repository) => void;
  onNewThread: () => void;
}

export function ChatHeader({
  activeRepo,
  indexedRepos,
  isSidebarOpen,
  onSwitchRepo,
  onNewThread,
}: ChatHeaderProps) {
  const [open, setOpen] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (!dropdownRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <header className="sticky top-0 z-30 shrink-0 w-full bg-[#FAFAFA]/85 dark:bg-[#0A0A0A]/85 backdrop-blur-md">
      <div className="max-w-[1020px] w-full mx-auto px-6">
        <div className="h-14 flex items-center justify-between gap-3">
          {/* Left: Single-Repo Selector Pill & Dropdown */}
          <div ref={dropdownRef} className="relative min-w-0">
            <button
              type="button"
              onClick={() => setOpen((prev) => !prev)}
              aria-expanded={open}
              className="h-8 px-3.5 rounded-full bg-white hover:bg-[#F3F3F5] dark:bg-[#141414] dark:hover:bg-[#1A1A1A] hairline flex items-center gap-2 text-[12.5px] transition-colors cursor-pointer max-w-full"
            >
              <span className="font-mono text-[#2563EB] dark:text-[#60A5FA] shrink-0">
                @
              </span>
              <span className="font-mono font-medium text-[#111111] dark:text-white truncate">
                {activeRepo?.fullName ?? "Loading repository..."}
              </span>
              <svg
                className="w-3.5 h-3.5 text-[#636366] dark:text-[#8E8E93] shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>

            {open && (
              <div className="absolute left-0 top-10 z-50 w-80 rounded-2xl bg-white dark:bg-[#141414] hairline-strong p-1.5 shadow-[0_18px_48px_rgba(0,0,0,0.12)] dark:shadow-[0_18px_48px_rgba(0,0,0,0.92)] animate-swap">
                <div className="px-2.5 py-1.5 flex items-center justify-between text-[10.5px] font-mono uppercase tracking-wider text-[#8E8E93] dark:text-[#636366]">
                  <span>Indexed Repositories</span>
                  <span className="text-[#227A52] dark:text-[#75C49E] tabular-nums">
                    {indexedRepos.length} Ready
                  </span>
                </div>

                <div className="space-y-0.5 max-h-72 overflow-y-auto">
                  {indexedRepos.length === 0 ? (
                    <div className="px-2.5 py-3 text-[12px] text-[#8E8E93] dark:text-[#636366]">
                      No indexed repositories found.
                    </div>
                  ) : (
                    indexedRepos.map((repo) => {
                      const isActive = repo.id === activeRepo?.id;
                      const dotColor = getLanguageColor(repo.language);
                      return (
                        <button
                          key={repo.id}
                          type="button"
                          onClick={() => {
                            setOpen(false);
                            if (!isActive) onSwitchRepo(repo);
                          }}
                          className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                            isActive
                              ? "bg-[#EFEFF2] text-[#111111] dark:bg-[#202020] dark:text-white"
                              : "text-[#52525B] hover:text-[#111111] hover:bg-black/[0.04] dark:text-[#8E8E93] dark:hover:text-white dark:hover:bg-[#1A1A1A]"
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{ backgroundColor: dotColor }}
                              />
                              <span
                                className={`font-mono text-[12px] truncate ${
                                  isActive ? "font-medium" : ""
                                }`}
                              >
                                {repo.fullName}
                              </span>
                            </div>
                            <div className="pl-4 text-[10.5px] font-mono text-[#8E8E93] dark:text-[#636366] mt-0.5 tabular-nums">
                              {repo.defaultBranch} ·{" "}
                              {repo.chunkCount.toLocaleString()} chunks
                            </div>
                          </div>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#ECF8F1] dark:bg-[#16221C] border border-[#3FA676]/30 dark:border-[#3FA676]/25 text-[10px] font-medium text-[#227A52] dark:text-[#75C49E] shrink-0">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#3FA676]" />
                            Indexed
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          {!isSidebarOpen && (
            <button
              type="button"
              onClick={onNewThread}
              className="h-8 px-3.5 rounded-full bg-[#F4F4F6] hover:bg-[#EAEAEF] dark:bg-[#151515] dark:hover:bg-[#1E1E1E] border border-black/10 hover:border-black/20 dark:border-white/10 dark:hover:border-white/20 text-[12.5px] font-medium text-[#111111] dark:text-[#E5E5EA] dark:hover:text-white transition-colors cursor-pointer shrink-0"
            >
              + New thread
            </button>
          )}
        </div>

        <SignatureRule />
      </div>
    </header>
  );
}
