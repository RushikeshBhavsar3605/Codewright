"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { ChatSession, Repository } from "@/lib/api";
import { useCurrentUser } from "@/hooks/use-auth";
import { useRepos, useRepository } from "@/hooks/use-repos";
import {
  useAllChatSessions,
  useChatMessages,
  useChatSessions,
  useCreateChatSession,
  useDeleteChatSession,
  useRepoFiles,
  useStreamChat,
} from "@/hooks/use-chat";
import { ChatSidebar } from "@/components/features/chat/chat-sidebar";
import { ChatHeader } from "@/components/features/chat/chat-header";
import { ChatEmptyState } from "@/components/features/chat/chat-empty-state";
import { ChatMessageItem } from "@/components/features/chat/chat-message-item";
import { ChatComposer } from "@/components/features/chat/chat-composer";
import { MarkdownRenderer } from "./markdown-renderer";

interface ChatWorkspaceProps {
  repoId: string;
}

export function ChatWorkspace({ repoId }: ChatWorkspaceProps) {
  const router = useRouter();
  const { data: user } = useCurrentUser();
  const { data: allRepos = [] } = useRepos();
  const { data: detailRepo } = useRepository(repoId);

  const activeRepo = React.useMemo(
    () => detailRepo ?? allRepos.find((r) => r.id === repoId),
    [detailRepo, allRepos, repoId],
  );

  const indexedRepos = React.useMemo(() => {
    const username = user?.githubUsername.toLowerCase();
    if (!username) return [];
    return allRepos.filter(
      (repo) =>
        repo.indexStatus === "READY" && repo.owner.toLowerCase() === username,
    );
  }, [allRepos, user?.githubUsername]);

  const reposById = React.useMemo(() => {
    const map = new Map<string, Repository>();
    for (const r of allRepos) map.set(r.id, r);
    if (detailRepo) map.set(detailRepo.id, detailRepo);
    return map;
  }, [allRepos, detailRepo]);

  const [activeSessionId, setActiveSessionId] = React.useState<string | null>(
    null,
  );
  const [composerValue, setComposerValue] = React.useState("");
  const [sidebarOpenDesktop, setSidebarOpenDesktop] = React.useState(true);
  const [sidebarOpenMobile, setSidebarOpenMobile] = React.useState(false);
  const [isDesktop, setIsDesktop] = React.useState(true);
  const [liveTraceOpen, setLiveTraceOpen] = React.useState(false);

  const scrollAreaRef = React.useRef<HTMLDivElement>(null);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  const { data: repoSessions = [] } = useChatSessions(repoId);
  const { data: allSessions } = useAllChatSessions();
  const { data: repoFiles = [] } = useRepoFiles(repoId);
  const { data: messages = [] } = useChatMessages(activeSessionId);

  const createSession = useCreateChatSession(repoId);
  const deleteSession = useDeleteChatSession();
  const streamChat = useStreamChat(activeSessionId);

  // Merge cross-repo sessions when backend supports GET /api/chat/sessions,
  // otherwise fall back seamlessly to current repository sessions.
  const sidebarSessions = React.useMemo(() => {
    if (Array.isArray(allSessions) && allSessions.length > 0) {
      const seen = new Set(allSessions.map((s) => s.id));
      const merged = [...allSessions];
      for (const s of repoSessions) {
        if (!seen.has(s.id)) merged.unshift(s);
      }
      return merged;
    }
    return repoSessions;
  }, [allSessions, repoSessions]);

  // Responsive breakpoint sync for floating sidebar choreography
  React.useEffect(() => {
    const updateBreakpoint = () => setIsDesktop(window.innerWidth >= 1024);
    updateBreakpoint();
    window.addEventListener("resize", updateBreakpoint);
    return () => window.removeEventListener("resize", updateBreakpoint);
  }, []);

  // Reset active session when switching repositories via URL param
  React.useEffect(() => {
    streamChat.stop();
    streamChat.clearStoppedPreview();
    setActiveSessionId(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [repoId]);

  // Keep chat scrolled to bottom during streaming & new messages
  React.useEffect(() => {
    const el = scrollAreaRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages.length, streamChat.streamText, streamChat.streaming]);

  const handleToggleSidebar = React.useCallback(() => {
    if (window.innerWidth >= 1024) {
      setSidebarOpenDesktop((prev) => !prev);
    } else {
      setSidebarOpenMobile((prev) => !prev);
    }
  }, []);

  const handleNewThread = React.useCallback(() => {
    if (streamChat.streaming) streamChat.stop();
    streamChat.clearStoppedPreview();
    setActiveSessionId(null);
    setSidebarOpenMobile(false);
    textareaRef.current?.focus();
  }, [streamChat]);

  // Global keyboard shortcuts: ⌘B toggle sidebar, N new thread, Esc stop/close
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (document.activeElement?.tagName ?? "").toUpperCase();
      const isTyping =
        tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        handleToggleSidebar();
      } else if (
        !isTyping &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        e.key.toLowerCase() === "n"
      ) {
        e.preventDefault();
        handleNewThread();
      } else if (e.key === "Escape") {
        if (streamChat.streaming) streamChat.stop();
        else setSidebarOpenMobile(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleToggleSidebar, handleNewThread, streamChat]);

  const handleSendPrompt = React.useCallback(
    async (customPrompt?: string) => {
      const text = (customPrompt ?? composerValue).trim();
      if (!text || streamChat.streaming || createSession.isPending) return;

      if (!customPrompt) setComposerValue("");
      streamChat.clearStoppedPreview();

      let targetSessionId = activeSessionId;
      if (!targetSessionId) {
        const title =
          text.length > 44 ? `${text.slice(0, 44).trim()}...` : text;
        try {
          const created = await createSession.mutateAsync(title);
          targetSessionId = created.id;
          setActiveSessionId(created.id);
        } catch {
          return;
        }
      }

      await streamChat.send(text, targetSessionId);
    },
    [composerValue, streamChat, createSession, activeSessionId],
  );

  const handleSelectSession = React.useCallback(
    (session: ChatSession) => {
      if (streamChat.streaming) streamChat.stop();
      streamChat.clearStoppedPreview();
      setSidebarOpenMobile(false);

      if (session.repositoryId !== repoId) {
        router.push(`/chat/${encodeURIComponent(session.repositoryId)}`);
        return;
      }
      setActiveSessionId(session.id);
    },
    [repoId, router, streamChat],
  );

  const handleDeleteSession = React.useCallback(
    (session: ChatSession) => {
      if (session.id === activeSessionId) {
        if (streamChat.streaming) streamChat.stop();
        setActiveSessionId(null);
      }
      deleteSession.mutate(session);
    },
    [activeSessionId, deleteSession, streamChat],
  );

  const handleSwitchRepo = React.useCallback(
    (repo: Repository) => {
      if (streamChat.streaming) streamChat.stop();
      router.push(`/chat/${encodeURIComponent(repo.id)}`);
    },
    [router, streamChat],
  );

  const handlePickFile = React.useCallback((filePath: string) => {
    setComposerValue(
      `Explain the main responsibilities and key functions in ${filePath}`,
    );
    textareaRef.current?.focus();
  }, []);

  const isSidebarOpen = isDesktop ? sidebarOpenDesktop : sidebarOpenMobile;
  const showEmptyState =
    !activeSessionId &&
    messages.length === 0 &&
    !streamChat.streaming &&
    !streamChat.stoppedPreview;

  const isThinkingPhase = streamChat.streaming && !streamChat.streamText;

  return (
    <div className="h-screen flex overflow-hidden bg-[#FAFAFA] dark:bg-[#0A0A0A] text-[#111111] dark:text-white selection:bg-black/15 dark:selection:bg-white/20">
      <ChatSidebar
        isOpen={isSidebarOpen}
        isMobileBackdropOpen={!isDesktop && sidebarOpenMobile}
        user={user}
        activeRepoId={repoId}
        reposById={reposById}
        sessions={sidebarSessions}
        activeSessionId={activeSessionId}
        onToggleSidebar={handleToggleSidebar}
        onCloseMobile={() => setSidebarOpenMobile(false)}
        onNewThread={handleNewThread}
        onSelectSession={handleSelectSession}
        onDeleteSession={handleDeleteSession}
      />

      <div
        className={`chat-main-workspace flex-1 min-w-0 flex flex-col h-screen bg-[#FAFAFA] dark:bg-[#0A0A0A] ${
          isDesktop && sidebarOpenDesktop ? "has-sidebar" : ""
        }`}
      >
        <ChatHeader
          activeRepo={activeRepo}
          indexedRepos={indexedRepos}
          isSidebarOpen={isSidebarOpen}
          onSwitchRepo={handleSwitchRepo}
          onNewThread={handleNewThread}
        />

        <main ref={scrollAreaRef} className="flex-1 overflow-y-auto">
          <div className="max-w-[1020px] w-full mx-auto px-6 min-h-full flex flex-col">
            {showEmptyState ? (
              <ChatEmptyState
                repo={activeRepo}
                repoFiles={repoFiles}
                onPickFile={handlePickFile}
                onSendStarter={(prompt) => void handleSendPrompt(prompt)}
              />
            ) : (
              <div className="py-7 space-y-6">
                {messages.map((msg) => (
                  <ChatMessageItem
                    key={msg.id}
                    message={msg}
                    repo={activeRepo}
                  />
                ))}

                {/* Live Reasoning & Streaming Assistant Turn */}
                {streamChat.streaming && (
                  <article className="space-y-3 animate-swap">
                    <div className="rounded-2xl bg-white dark:bg-[#141414] hairline overflow-hidden">
                      <button
                        type="button"
                        disabled={streamChat.liveToolCalls.length === 0}
                        onClick={() => setLiveTraceOpen((prev) => !prev)}
                        className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-[12px] hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors cursor-pointer disabled:cursor-default"
                      >
                        <span className="inline-flex items-center gap-2 text-[#0F766E] dark:text-[#52D1B8] font-mono tabular-nums">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#0F766E] dark:bg-[#52D1B8] animate-pulse" />
                          <span>
                            {isThinkingPhase
                              ? `${streamChat.reasoningStage} · ${(streamChat.elapsedMs / 1000).toFixed(1)}s`
                              : `Streaming answer · ${(streamChat.elapsedMs / 1000).toFixed(1)}s`}
                          </span>
                        </span>
                        {streamChat.liveToolCalls.length > 0 && (
                          <svg
                            className={`w-3.5 h-3.5 text-[#636366] dark:text-[#8E8E93] transition-transform ${
                              liveTraceOpen ? "rotate-180" : ""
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

                      {liveTraceOpen && streamChat.liveToolCalls.length > 0 && (
                        <div className="px-3.5 pb-3.5 pt-2 border-t border-black/[0.06] dark:border-white/[0.06] space-y-2">
                          {streamChat.liveToolCalls.map((t, idx) => (
                            <div
                              key={`${t.name}-${idx}`}
                              className="rounded-xl bg-[#F5F5F7] dark:bg-[#0E0E0E] hairline-subtle p-2.5 font-mono text-[11px] space-y-1"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-[#0F766E] dark:text-[#52D1B8] font-medium">
                                  Context retrieval
                                </span>
                                {t.ms != null && (
                                  <span className="text-[#8E8E93] dark:text-[#636366] tabular-nums">
                                    {t.ms}ms
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {streamChat.streamText && (
                      <MarkdownRenderer
                        content={streamChat.streamText}
                        isStreaming
                      />
                    )}
                  </article>
                )}

                {/* Aborted Stream Notice */}
                {!streamChat.streaming && streamChat.stoppedPreview && (
                  <article className="space-y-2 animate-swap">
                    <MarkdownRenderer content={streamChat.stoppedPreview} />
                    <span className="inline-flex px-2.5 py-0.5 rounded-full bg-white dark:bg-[#141414] hairline font-mono text-[11px] text-[#636366] dark:text-[#8E8E93]">
                      Generation stopped
                    </span>
                  </article>
                )}
              </div>
            )}
          </div>
        </main>

        <ChatComposer
          value={composerValue}
          repoFullName={activeRepo?.fullName ?? "repository"}
          isStreaming={streamChat.streaming}
          disabled={!activeRepo || activeRepo.indexStatus !== "READY"}
          textareaRef={textareaRef}
          onChange={setComposerValue}
          onSend={() => void handleSendPrompt()}
          onStop={streamChat.stop}
        />
      </div>
    </div>
  );
}
