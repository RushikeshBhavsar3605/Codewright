"use client";

import * as React from "react";
import Link from "next/link";
import type { ChatSession, Repository, User } from "@/lib/api";
import { BotMascot } from "@/components/brand/bot-mascot";
import { SignatureRule } from "@/components/brand/signature-rule";
import { getLanguageColor } from "@/lib/constants/dashboard";
import {
  HISTORY_GROUP_ORDER,
  formatShortRelativeTime,
  getHistoryGroup,
} from "@/lib/constants/chat";

interface ChatSidebarProps {
  isOpen: boolean;
  isMobileBackdropOpen: boolean;
  user: User | undefined;
  activeRepoId: string;
  reposById: Map<string, Repository>;
  sessions: ChatSession[];
  activeSessionId: string | null;
  onToggleSidebar: () => void;
  onCloseMobile: () => void;
  onNewThread: () => void;
  onSelectSession: (session: ChatSession) => void;
  onDeleteSession: (session: ChatSession) => void;
}

export function ChatSidebar({
  isOpen,
  isMobileBackdropOpen,
  user,
  activeRepoId,
  reposById,
  sessions,
  activeSessionId,
  onToggleSidebar,
  onCloseMobile,
  onNewThread,
  onSelectSession,
  onDeleteSession,
}: ChatSidebarProps) {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [scope, setScope] = React.useState<"all" | "current">("all");
  const searchInputRef = React.useRef<HTMLInputElement>(null);

  const allCount = sessions.length;
  const currentRepoCount = React.useMemo(
    () => sessions.filter((s) => s.repositoryId === activeRepoId).length,
    [sessions, activeRepoId],
  );

  const filteredSessions = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sessions.filter((s) => {
      if (scope === "current" && s.repositoryId !== activeRepoId) return false;
      if (q) {
        const repoName = reposById.get(s.repositoryId)?.fullName ?? "";
        if (!`${s.title} ${repoName}`.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [sessions, scope, activeRepoId, searchQuery, reposById]);

  const groupedSessions = React.useMemo(() => {
    const buckets = new Map<string, ChatSession[]>();
    for (const s of filteredSessions) {
      const group = getHistoryGroup(s.createdAt);
      const list = buckets.get(group) ?? [];
      list.push(s);
      buckets.set(group, list);
    }
    return HISTORY_GROUP_ORDER.map((group) => ({
      group,
      items: buckets.get(group) ?? [],
    })).filter((entry) => entry.items.length > 0);
  }, [filteredSessions]);

  const initials = (user?.displayName || user?.githubUsername || "CA")
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      {/* Mobile Backdrop (< 1024px) */}
      <div
        onClick={onCloseMobile}
        aria-hidden="true"
        className={`fixed inset-0 z-[45] lg:hidden bg-black/40 dark:bg-black/65 backdrop-blur-[4px] transition-all duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isMobileBackdropOpen
            ? "opacity-100 visible pointer-events-auto"
            : "opacity-0 invisible pointer-events-none"
        }`}
      />

      {/* Far-Left External Sidebar Open Button */}
      <button
        type="button"
        onClick={onToggleSidebar}
        title="Open history (⌘B)"
        aria-label="Open history"
        className={`fixed top-3.5 left-4 z-40 h-9 w-9 rounded-full bg-white hover:bg-[#F3F3F5] dark:bg-[#141414] dark:hover:bg-[#1C1C1C] hairline hover:border-black/20 dark:hover:border-white/25 shadow-[0_6px_20px_rgba(0,0,0,0.1)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.65)] flex items-center justify-center text-[#636366] hover:text-[#111111] dark:text-[#A1A1AA] dark:hover:text-white cursor-pointer transition-all ease-[cubic-bezier(0.22,1,0.36,1)] ${
          !isOpen
            ? "opacity-100 scale-100 pointer-events-auto duration-[260ms] delay-150"
            : "opacity-0 scale-90 pointer-events-none duration-150 delay-0"
        }`}
      >
        <svg
          className="w-4 h-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <line x1="9" y1="3" x2="9" y2="21" />
          <polyline points="13 9 16 12 13 15" />
        </svg>
      </button>

      {/* Floating Detached Sidebar */}
      <aside
        aria-label="Chat history"
        className={`fixed top-3 bottom-3 left-3 z-50 w-[272px] rounded-[22px] bg-white/95 dark:bg-[#121212]/95 backdrop-blur-lg border border-black/[0.08] dark:border-white/[0.09] shadow-[0_20px_50px_rgba(0,0,0,0.1)] dark:shadow-[0_24px_64px_rgba(0,0,0,0.75)] flex flex-col overflow-hidden will-change-transform transition-all duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpen
            ? "translate-x-0 scale-100 opacity-100 visible pointer-events-auto"
            : "-translate-x-6 scale-[0.975] opacity-0 invisible pointer-events-none"
        }`}
      >
        {/* Top Header: Mini Mint Teal Index Bot + CODEATLAS + Circular Collapse Button */}
        <div className="h-14 px-4 flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={onNewThread}
            className="flex items-center gap-2.5 group cursor-pointer"
          >
            <BotMascot botId="index" className="w-6 h-6" />
            <span className="text-[12.5px] font-bold tracking-[0.08em] uppercase text-[#111111] dark:text-white group-hover:opacity-90 transition-opacity">
              CODEATLAS
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleSidebar}
            title="Collapse sidebar (⌘B)"
            aria-label="Collapse sidebar"
            className="w-7 h-7 rounded-full bg-[#F3F3F5] hover:bg-[#E7E7EC] dark:bg-[#1A1A1A] dark:hover:bg-[#242424] hairline flex items-center justify-center text-[#636366] hover:text-[#111111] dark:text-[#8E8E93] dark:hover:text-white transition-colors cursor-pointer"
          >
            <svg
              className="w-3.5 h-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="3" width="18" height="18" rx="3" />
              <line x1="9" y1="3" x2="9" y2="21" />
              <polyline points="15 9 12 12 15 15" />
            </svg>
          </button>
        </div>

        {/* Controls: + New thread, Search Pill, Scope Toggle */}
        <div className="px-3.5 pb-3 space-y-2.5 shrink-0">
          <button
            type="button"
            onClick={onNewThread}
            className="h-10 w-full rounded-full bg-[#F4F4F6] hover:bg-[#EAEAEF] dark:bg-[#171717] dark:hover:bg-[#1F1F1F] border border-black/10 hover:border-black/20 dark:border-white/10 dark:hover:border-white/20 text-[#111111] dark:text-[#F2F2F5] text-[13px] font-medium flex items-center justify-center gap-2 transition-all active:scale-[0.985] cursor-pointer"
          >
            <svg
              className="w-3.5 h-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.2}
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span>New thread</span>
          </button>

          {/* Search Pill */}
          <div className="relative">
            <svg
              className="w-3.5 h-3.5 text-[#8E8E93] dark:text-[#636366] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search history..."
              className="w-full h-8 pl-8 pr-7 rounded-full bg-[#F3F3F5] dark:bg-[#1A1A1A] hairline text-[12px] text-[#111111] dark:text-white placeholder-[#8E8E93] dark:placeholder-[#636366] focus:outline-none focus:border-black/25 dark:focus:border-white/25 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  searchInputRef.current?.focus();
                }}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-black/10 hover:bg-black/20 dark:bg-[#262626] dark:hover:bg-[#333333] text-[#636366] hover:text-[#111111] dark:text-[#8E8E93] dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <svg
                  className="w-2.5 h-2.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            )}
          </div>

          {/* Segmented Pill Filter: All repos vs This repo */}
          <div
            className="grid grid-cols-2 p-0.5 rounded-full bg-[#F3F3F5] dark:bg-[#1A1A1A] hairline text-[11px]"
            role="group"
            aria-label="Filter history scope"
          >
            <button
              type="button"
              onClick={() => setScope("all")}
              className={`py-1 px-2 rounded-full font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                scope === "all"
                  ? "bg-white text-[#111111] shadow-xs dark:bg-[#262626] dark:text-white dark:shadow-none"
                  : "text-[#636366] hover:text-[#111111] dark:text-[#8E8E93] dark:hover:text-white"
              }`}
            >
              <span>All repos</span>
              <span className="font-mono text-[10px] tabular-nums opacity-75">
                {allCount}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setScope("current")}
              className={`py-1 px-2 rounded-full font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                scope === "current"
                  ? "bg-white text-[#111111] shadow-xs dark:bg-[#262626] dark:text-white dark:shadow-none"
                  : "text-[#636366] hover:text-[#111111] dark:text-[#8E8E93] dark:hover:text-white"
              }`}
            >
              <span>This repo</span>
              <span className="font-mono text-[10px] tabular-nums opacity-75">
                {currentRepoCount}
              </span>
            </button>
          </div>
        </div>

        {/* Grok Signature Rule Divider */}
        <div className="px-3.5 shrink-0">
          <SignatureRule />
        </div>

        {/* Scrollable Thread List */}
        <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4">
          {groupedSessions.length === 0 ? (
            <div className="px-3 py-8 text-center space-y-2.5">
              <div className="text-[12px] text-[#8E8E93] dark:text-[#636366]">
                {sessions.length === 0
                  ? "No threads yet. Ask a question to start."
                  : "No matching threads found."}
              </div>
              {(searchQuery || scope !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setScope("all");
                  }}
                  className="px-3 py-1 rounded-full bg-[#F3F3F5] hover:bg-[#E7E7EC] dark:bg-[#1C1C1C] dark:hover:bg-[#242424] hairline text-[11px] font-medium text-[#111111] dark:text-white/90 transition-colors cursor-pointer"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            groupedSessions.map(({ group, items }) => (
              <div key={group} className="space-y-1">
                <div className="px-2.5 text-[10px] font-mono uppercase tracking-wider text-[#8E8E93] dark:text-[#636366]">
                  {group}
                </div>
                {items.map((session) => {
                  const isActive = session.id === activeSessionId;
                  const repo = reposById.get(session.repositoryId);
                  const shortRepo = repo?.name ?? "repository";
                  const dotColor = getLanguageColor(repo?.language ?? null);

                  return (
                    <div
                      key={session.id}
                      onClick={() => onSelectSession(session)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onSelectSession(session);
                        }
                      }}
                      className={`group relative flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl cursor-pointer transition-colors ${
                        isActive
                          ? "bg-[#EFEFF2] dark:bg-[#202020] hairline text-[#111111] dark:text-white"
                          : "border border-transparent text-[#52525B] hover:text-[#111111] hover:bg-black/[0.04] dark:text-[#A1A1AA] dark:hover:text-white dark:hover:bg-[#18181A]"
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-1.5 h-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: dotColor }}
                          />
                          <span className="text-[12.5px] font-medium truncate leading-snug">
                            {session.title}
                          </span>
                        </div>
                        <div className="pl-3.5 mt-0.5 text-[10.5px] font-mono text-[#8E8E93] dark:text-[#636366] truncate">
                          {shortRepo}
                        </div>
                      </div>

                      <div className="relative w-7 h-6 flex items-center justify-end shrink-0">
                        <span className="font-mono text-[10px] text-[#8E8E93] dark:text-[#636366] tabular-nums group-hover:opacity-0 transition-opacity">
                          {formatShortRelativeTime(session.createdAt)}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteSession(session);
                          }}
                          title="Delete thread"
                          aria-label={`Delete ${session.title}`}
                          className="absolute inset-0 opacity-0 group-hover:opacity-100 rounded-lg hover:bg-black/[0.08] dark:hover:bg-[#2A2A2E] text-[#636366] hover:text-red-500 dark:text-[#8E8E93] dark:hover:text-red-400 flex items-center justify-center transition-all cursor-pointer"
                        >
                          <svg
                            className="w-3.5 h-3.5"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                          >
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                            <path d="M10 11v6M14 11v6" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ))
          )}
        </div>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-black/[0.06] dark:border-white/[0.06] space-y-2 shrink-0 bg-white/70 dark:bg-[#121212]/60">
          <Link
            href="/dashboard"
            className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#F4F4F6] hover:bg-[#EAEAEF] dark:bg-[#1A1A1A] dark:hover:bg-[#222222] hairline-subtle text-[12px] text-[#27272A] hover:text-[#111111] dark:text-[#D4D4D8] dark:hover:text-white transition-colors"
          >
            <span className="flex items-center gap-2">
              <svg
                className="w-3.5 h-3.5 text-[#636366] dark:text-[#8E8E93]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
              >
                <line x1="19" y1="12" x2="5" y2="12" />
                <polyline points="12 19 5 12 12 5" />
              </svg>
              <span className="font-medium">Repositories</span>
            </span>
            <span className="px-2 py-0.5 rounded-full bg-black/[0.06] dark:bg-[#262626] font-mono text-[10px] text-[#636366] dark:text-[#8E8E93]">
              Dashboard
            </span>
          </Link>

          <div className="flex items-center justify-between px-2.5 py-1.5 rounded-xl">
            <div className="flex items-center gap-2 min-w-0">
              <span className="relative w-6 h-6 rounded-full bg-[#E5E5EA] dark:bg-[#242424] hairline flex items-center justify-center text-[10px] font-semibold text-[#111111] dark:text-white shrink-0">
                {user?.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.avatarUrl}
                    alt={user.displayName}
                    className="w-6 h-6 rounded-full object-cover"
                  />
                ) : (
                  initials
                )}
                <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#3FA676] ring-2 ring-white dark:ring-[#121212]" />
              </span>
              <span className="font-mono text-[11.5px] text-[#27272A] dark:text-white/90 truncate">
                @{user?.githubUsername ?? "account"}
              </span>
            </div>
            <kbd className="px-1.5 py-0.5 rounded bg-[#F3F3F5] dark:bg-[#1E1E1E] hairline font-mono text-[10px] text-[#636366] dark:text-[#8E8E93] shrink-0">
              ⌘B
            </kbd>
          </div>
        </div>
      </aside>
    </>
  );
}
