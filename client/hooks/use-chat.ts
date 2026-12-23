"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";

import {
  api,
  ApiError,
  type ChatMessage,
  type ChatSession,
  type ToolCallTrace,
} from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import { streamChatMessage } from "@/lib/stream-chat";
import { toast } from "@/components/ui/toast";

export function useChatSessions(repositoryId: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.chat.sessions(repositoryId),
    queryFn: () => api.listSessions(repositoryId),
    enabled: Boolean(repositoryId) && enabled,
  });
}

/**
 * Progressive cross-repo session list:
 * Calls GET /api/chat/sessions; if backend hasn't implemented un-scoped sessions yet
 * (400/404/405), returns null so the UI falls back seamlessly to current repo sessions.
 */
export function useAllChatSessions(enabled = true) {
  return useQuery({
    queryKey: queryKeys.chat.allSessions(),
    queryFn: async () => {
      try {
        return await api.listAllSessions();
      } catch (err) {
        if (err instanceof ApiError && [400, 404, 405].includes(err.status)) {
          return null;
        }
        throw err;
      }
    },
    enabled,
    retry: false,
    staleTime: 30_000,
  });
}

export function useChatMessages(sessionId: string | null) {
  return useQuery({
    queryKey: queryKeys.chat.messages(sessionId ?? ""),
    queryFn: () => api.getMessages(sessionId!),
    enabled: Boolean(sessionId),
  });
}

export function useCreateChatSession(repositoryId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (title?: string) => api.createSession(repositoryId, title),
    onSuccess: (session) => {
      queryClient.setQueryData<ChatSession[]>(
        queryKeys.chat.sessions(repositoryId),
        (prev) => (prev ? [session, ...prev] : [session]),
      );
      queryClient.setQueryData<ChatSession[] | null>(
        queryKeys.chat.allSessions(),
        (prev) => (Array.isArray(prev) ? [session, ...prev] : prev),
      );
      queryClient.setQueryData(queryKeys.chat.messages(session.id), []);
      void queryClient.invalidateQueries({
        queryKey: queryKeys.chat.sessions(repositoryId),
      });
    },
    onError: (error: Error) => {
      toast.add({
        title: "Could not create chat",
        description: error.message,
        type: "error",
      });
    },
  });
}

/**
 * Progressive delete session hook:
 * Deletes via DELETE /api/chat/sessions/{id} once implemented on backend.
 */
export function useDeleteChatSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (session: ChatSession) => {
      await api.deleteSession(session.id);
      return session;
    },
    onSuccess: (deleted) => {
      queryClient.setQueryData<ChatSession[]>(
        queryKeys.chat.sessions(deleted.repositoryId),
        (prev) => (prev ? prev.filter((s) => s.id !== deleted.id) : prev),
      );
      queryClient.setQueryData<ChatSession[] | null>(
        queryKeys.chat.allSessions(),
        (prev) =>
          Array.isArray(prev) ? prev.filter((s) => s.id !== deleted.id) : prev,
      );
      queryClient.removeQueries({
        queryKey: queryKeys.chat.messages(deleted.id),
      });
      toast.add({
        title: "Thread deleted",
        description: `Deleted "${deleted.title}".`,
        type: "success",
      });
    },
    onError: (error: Error) => {
      if (error instanceof ApiError && [404, 405].includes(error.status)) {
        toast.add({
          title: "Delete endpoint not enabled yet",
          description:
            "Add DELETE /api/chat/sessions/{id} on Spring Boot to delete threads.",
          type: "error",
        });
        return;
      }
      toast.add({
        title: "Could not delete thread",
        description: error.message,
        type: "error",
      });
    },
  });
}

/**
 * Progressive indexed file list for empty-state chips.
 * Silently returns [] if GET /api/repos/{id}/files is not yet implemented.
 */
export function useRepoFiles(repositoryId: string) {
  return useQuery({
    queryKey: queryKeys.repos.files(repositoryId),
    queryFn: async () => {
      try {
        return await api.listRepoFiles(repositoryId);
      } catch (err) {
        if (err instanceof ApiError && [404, 405].includes(err.status)) {
          return [];
        }
        throw err;
      }
    },
    enabled: Boolean(repositoryId),
    retry: false,
    staleTime: 5 * 60_000,
  });
}

/**
 * Progressive file snippet fetcher for CitationEvidenceCard.
 * Silently returns null if GET /api/repos/{id}/file is not yet implemented.
 */
export function useCitationSnippet(
  repositoryId: string,
  filePath: string | null,
  startLine: number | null,
  endLine: number | null,
  enabled: boolean,
) {
  return useQuery({
    queryKey: queryKeys.repos.fileSnippet(
      repositoryId,
      filePath ?? "",
      startLine,
      endLine,
    ),
    queryFn: async () => {
      try {
        return await api.getFileSnippet(
          repositoryId,
          filePath!,
          startLine,
          endLine,
        );
      } catch (err) {
        if (err instanceof ApiError && [404, 405].includes(err.status)) {
          return null;
        }
        throw err;
      }
    },
    enabled: Boolean(repositoryId && filePath && enabled),
    retry: false,
    staleTime: 5 * 60_000,
  });
}

export function useStreamChat(sessionId: string | null) {
  const queryClient = useQueryClient();
  const [streaming, setStreaming] = useState(false);
  const [streamText, setStreamText] = useState("");
  const [reasoningStage, setReasoningStage] = useState(
    "Searching indexed codebase...",
  );
  const [liveToolCalls, setLiveToolCalls] = useState<ToolCallTrace[]>([]);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [stoppedPreview, setStoppedPreview] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const streamTextRef = useRef("");
  const startTimeRef = useRef(0);

  useEffect(() => {
    if (!streaming) return;
    const id = setInterval(() => {
      setElapsedMs(Date.now() - startTimeRef.current);
    }, 100);
    return () => clearInterval(id);
  }, [streaming]);

  const send = useCallback(
    async (content: string, overrideSessionId?: string) => {
      const targetSessionId = overrideSessionId ?? sessionId;
      if (!targetSessionId || !content.trim() || streaming) return;

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const optimisticId = `temp-${Date.now()}`;
      const optimistic: ChatMessage = {
        id: optimisticId,
        role: "USER",
        content: content.trim(),
        citations: [],
        createdAt: new Date().toISOString(),
      };

      queryClient.setQueryData<ChatMessage[]>(
        queryKeys.chat.messages(targetSessionId),
        (prev) => [...(prev ?? []), optimistic],
      );

      startTimeRef.current = Date.now();
      streamTextRef.current = "";
      setStreaming(true);
      setStreamText("");
      setStoppedPreview(null);
      setReasoningStage("Searching indexed codebase...");
      setLiveToolCalls([]);
      setElapsedMs(0);

      const collectedToolCalls: ToolCallTrace[] = [];

      try {
        await streamChatMessage(targetSessionId, content.trim(), {
          signal: controller.signal,
          onUserMessage: (message) => {
            queryClient.setQueryData<ChatMessage[]>(
              queryKeys.chat.messages(targetSessionId),
              (prev) => [
                ...(prev ?? []).filter((m) => m.id !== optimisticId),
                message,
              ],
            );
          },
          onReasoning: () => {
            setReasoningStage("Searching indexed context...");
          },
          onToolCall: (toolCall) => {
            collectedToolCalls.push(toolCall);
            setLiveToolCalls((prev) => [...prev, toolCall]);
            setReasoningStage("Retrieving relevant code...");
          },
          onToken: (token) => {
            streamTextRef.current += token;
            setStreamText((prev) => prev + token);
          },
          onAssistantMessage: (message) => {
            const enriched: ChatMessage = {
              ...message,
              toolCalls:
                message.toolCalls && message.toolCalls.length > 0
                  ? message.toolCalls
                  : collectedToolCalls.length > 0
                    ? collectedToolCalls
                    : undefined,
              reasoningElapsedMs:
                message.reasoningElapsedMs ??
                Math.max(100, Date.now() - startTimeRef.current),
            };
            queryClient.setQueryData<ChatMessage[]>(
              queryKeys.chat.messages(targetSessionId),
              (prev) => [...(prev ?? []), enriched],
            );
            streamTextRef.current = "";
            setStreamText("");
            setLiveToolCalls([]);
          },
        });
      } catch (err) {
        if ((err as Error).name === "AbortError") {
          setStoppedPreview(
            streamTextRef.current || "Stopped before answer generation.",
          );
          return;
        }
        toast.add({
          title: "Message failed",
          description: err instanceof Error ? err.message : "Unknown error",
          type: "error",
        });
        queryClient.setQueryData<ChatMessage[]>(
          queryKeys.chat.messages(targetSessionId),
          (prev) => (prev ?? []).filter((m) => m.id !== optimisticId),
        );
        streamTextRef.current = "";
        setStreamText("");
      } finally {
        setStreaming(false);
      }
    },
    [sessionId, streaming, queryClient],
  );

  const stop = useCallback(() => {
    abortRef.current?.abort();
    setStreaming(false);
  }, []);

  const clearStoppedPreview = useCallback(() => {
    setStoppedPreview(null);
  }, []);

  return {
    send,
    stop,
    streaming,
    streamText,
    reasoningStage,
    liveToolCalls,
    elapsedMs,
    stoppedPreview,
    clearStoppedPreview,
  };
}
