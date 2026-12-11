"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { Repository } from "@/lib/api";
import { useCurrentUser, useLogout } from "@/hooks/use-auth";
import { useRefreshRepos, useRepos, useStartIndexing } from "@/hooks/use-repos";
import { BotMascot } from "@/components/brand/bot-mascot";
import { SignatureRule } from "@/components/brand/signature-rule";
import {
  DashboardHeader,
  type OwnerOption,
} from "@/components/features/dashboard/dashboard-header";
import { RepoToolbar } from "@/components/features/dashboard/repo-toolbar";
import { RepoCard } from "@/components/features/dashboard/repo-card";
import { RepoListRow } from "@/components/features/dashboard/repo-list-row";
import { RepoInspectorDrawer } from "@/components/features/dashboard/repo-inspector-drawer";
import { RepoCommandPalette } from "@/components/features/dashboard/repo-command-palette";
import {
  ALL_OWNERS_KEY,
  LAYOUT_STORAGE_KEY,
  getRepoChatUrl,
  type LayoutMode,
  type SortOption,
  type StatusFilter,
  type VisibilityFilter,
} from "@/lib/constants/dashboard";

export function RepositoriesDashboard() {
  const router = useRouter();
  const { data: user } = useCurrentUser();
  const logout = useLogout();
  const { data: repos = [], isLoading, isError, error, refetch } = useRepos();
  const refreshRepos = useRefreshRepos();
  const startIndexing = useStartIndexing();

  const [selectedOwner, setSelectedOwner] =
    React.useState<string>(ALL_OWNERS_KEY);
  const [layoutMode, setLayoutMode] = React.useState<LayoutMode>("smart");
  const [visibilityFilter, setVisibilityFilter] =
    React.useState<VisibilityFilter>("all");
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [sortBy, setSortBy] = React.useState<SortOption>("recent");
  const [activeDrawerRepoId, setActiveDrawerRepoId] = React.useState<
    string | null
  >(null);
  const [cmdOpen, setCmdOpen] = React.useState(false);
  const [startingRepoId, setStartingRepoId] = React.useState<string | null>(
    null,
  );
  const [promotedRepoId, setPromotedRepoId] = React.useState<string | null>(
    null,
  );

  const searchInputRef = React.useRef<HTMLInputElement>(null);
  const prevStatusMapRef = React.useRef<Map<string, Repository["indexStatus"]>>(
    new Map(),
  );

  // Hydrate persisted layout mode safely on client
  React.useEffect(() => {
    try {
      const saved = localStorage.getItem(LAYOUT_STORAGE_KEY);
      if (saved === "smart" || saved === "cards" || saved === "list") {
        setLayoutMode(saved);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Detect INDEXING -> READY promotion for subtle border highlight animation
  React.useEffect(() => {
    const prevMap = prevStatusMapRef.current;
    for (const repo of repos) {
      if (prevMap.get(repo.id) === "INDEXING" && repo.indexStatus === "READY") {
        setPromotedRepoId(repo.id);
        const timer = setTimeout(() => setPromotedRepoId(null), 1200);
        prevMap.set(repo.id, repo.indexStatus);
        return () => clearTimeout(timer);
      }
      prevMap.set(repo.id, repo.indexStatus);
    }
  }, [repos]);

  // Global keyboard shortcuts (⌘K, /, Escape)
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        if (document.activeElement === searchInputRef.current) {
          searchInputRef.current?.blur();
        }
        setCmdOpen(false);
        setActiveDrawerRepoId(null);
      } else if (
        e.key === "/" &&
        !["INPUT", "TEXTAREA", "SELECT"].includes(
          (document.activeElement?.tagName ?? "").toUpperCase(),
        )
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleLayoutChange = React.useCallback((mode: LayoutMode) => {
    setLayoutMode(mode);
    try {
      localStorage.setItem(LAYOUT_STORAGE_KEY, mode);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleResetFilters = React.useCallback(() => {
    setVisibilityFilter("all");
    setStatusFilter("all");
    setSearchQuery("");
    setSortBy("recent");
  }, []);

  const handleStartIndex = React.useCallback(
    (repoId: string) => {
      setStartingRepoId(repoId);
      startIndexing.mutate(repoId, {
        onSettled: () => setStartingRepoId(null),
      });
    },
    [startIndexing],
  );

  const handleOpenChat = React.useCallback(
    (repo: Repository) => {
      router.push(getRepoChatUrl(repo));
    },
    [router],
  );

  // Derive unique GitHub owners/orgs dynamically from real repos
  const owners = React.useMemo<OwnerOption[]>(() => {
    const counts = new Map<string, number>();
    for (const r of repos) {
      counts.set(r.owner, (counts.get(r.owner) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([owner, count]) => ({ owner, count }))
      .sort((a, b) => b.count - a.count);
  }, [repos]);

  const ownerScopedRepos = React.useMemo(() => {
    if (selectedOwner === ALL_OWNERS_KEY) return repos;
    return repos.filter((r) => r.owner === selectedOwner);
  }, [repos, selectedOwner]);

  const stats = React.useMemo(() => {
    const total = ownerScopedRepos.length;
    const priv = ownerScopedRepos.filter((r) => r.isPrivate).length;
    const pub = total - priv;
    const indexed = ownerScopedRepos.filter(
      (r) => r.indexStatus === "READY",
    ).length;
    return { total, pub, priv, indexed };
  }, [ownerScopedRepos]);

  const filteredRepos = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = ownerScopedRepos.filter((r) => {
      if (visibilityFilter === "public" && r.isPrivate) return false;
      if (visibilityFilter === "private" && !r.isPrivate) return false;
      if (statusFilter === "indexed" && r.indexStatus !== "READY") return false;
      if (statusFilter === "unindexed" && r.indexStatus === "READY")
        return false;
      if (q) {
        const hay =
          `${r.fullName} ${r.description ?? ""} ${r.language ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "name") return a.fullName.localeCompare(b.fullName);
      if (sortBy === "indexed") {
        const rank = (s: Repository["indexStatus"]) =>
          s === "READY" ? 0 : s === "INDEXING" ? 1 : s === "FAILED" ? 2 : 3;
        if (rank(a.indexStatus) !== rank(b.indexStatus)) {
          return rank(a.indexStatus) - rank(b.indexStatus);
        }
        return a.fullName.localeCompare(b.fullName);
      }
      // "recent": most recently indexed first, then fallback to githubRepoId desc
      const aTime = a.indexedAt ? new Date(a.indexedAt).getTime() : 0;
      const bTime = b.indexedAt ? new Date(b.indexedAt).getTime() : 0;
      if (aTime !== bTime) return bTime - aTime;
      return b.githubRepoId - a.githubRepoId;
    });
  }, [ownerScopedRepos, visibilityFilter, statusFilter, searchQuery, sortBy]);

  const readyRepos = React.useMemo(
    () => filteredRepos.filter((r) => r.indexStatus === "READY"),
    [filteredRepos],
  );
  const availableRepos = React.useMemo(
    () => filteredRepos.filter((r) => r.indexStatus !== "READY"),
    [filteredRepos],
  );

  const activeDrawerRepo = React.useMemo(
    () => repos.find((r) => r.id === activeDrawerRepoId) ?? null,
    [repos, activeDrawerRepoId],
  );

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white selection:bg-white/20 selection:text-white flex flex-col">
      <DashboardHeader
        user={user}
        owners={owners}
        selectedOwner={selectedOwner}
        totalRepoCount={repos.length}
        isSyncing={refreshRepos.isPending}
        isLoggingOut={logout.isPending}
        onSelectOwner={(owner) => {
          setSelectedOwner(owner);
          setActiveDrawerRepoId(null);
        }}
        onResetFilters={handleResetFilters}
        onOpenCommandPalette={() => setCmdOpen(true)}
        onSyncGitHub={() => refreshRepos.mutate()}
        onLogout={() => logout.mutate()}
      />

      <main className="flex-1 w-full max-w-[1020px] mx-auto px-6 py-8 pb-28 space-y-6">
        {/* Page Header + Live Compact Telemetry */}
        <div className="space-y-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="mt-0.5 shrink-0" aria-hidden="true">
                <BotMascot botId="index" className="w-9 h-9" />
              </div>
              <div>
                <h1 className="text-[26px] sm:text-[30px] font-semibold leading-[1.1] tracking-editorial text-white">
                  Repositories
                </h1>
                <p className="text-[13.5px] text-[#8E8E93] mt-1">
                  Select GitHub repositories to index for commit-pinned codebase
                  chat.
                </p>
              </div>
            </div>

            <div className="inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 px-3.5 py-1.5 rounded-full bg-[#141414] hairline text-[12px] font-mono tabular-nums self-start md:self-auto shrink-0">
              <span className="text-white font-medium">
                {stats.total}{" "}
                <span className="text-[#8E8E93] font-normal">Total</span>
              </span>
              <span className="text-white/15">·</span>
              <span className="text-white/90">
                {stats.pub} <span className="text-[#8E8E93]">Public</span>
              </span>
              <span className="text-white/15">·</span>
              <span className="text-white/90">
                {stats.priv} <span className="text-[#8E8E93]">Private</span>
              </span>
              <span className="text-white/15">·</span>
              <span className="inline-flex items-center gap-1.5 text-[#75C49E] font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-[#3FA676]" />
                <span>{stats.indexed}</span> Indexed
              </span>
            </div>
          </div>

          <SignatureRule />
        </div>

        {/* Filter, Search, Sort & Layout Toolbar */}
        <RepoToolbar
          totalCount={stats.total}
          publicCount={stats.pub}
          privateCount={stats.priv}
          visibilityFilter={visibilityFilter}
          statusFilter={statusFilter}
          layoutMode={layoutMode}
          searchQuery={searchQuery}
          sortBy={sortBy}
          searchInputRef={searchInputRef}
          onVisibilityChange={setVisibilityFilter}
          onStatusChange={setStatusFilter}
          onLayoutChange={handleLayoutChange}
          onSearchChange={setSearchQuery}
          onSortChange={setSortBy}
        />

        {/* Repositories Stage */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-44 rounded-[22px] bg-[#141414] hairline p-5 animate-pulse flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="h-4 w-44 rounded bg-white/[0.06]" />
                  <div className="h-3 w-full rounded bg-white/[0.04]" />
                  <div className="h-3 w-2/3 rounded bg-white/[0.04]" />
                </div>
                <div className="h-8 w-28 rounded-full bg-white/[0.06] self-end" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-[22px] bg-[#141414] hairline px-6 py-12 text-center space-y-3">
            <div className="text-[14px] font-medium text-white">
              Could not load repositories
            </div>
            <p className="text-[12.5px] text-[#8E8E93]">
              {error instanceof Error ? error.message : "Unexpected API error."}
            </p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="h-8 px-4 rounded-full bg-white text-[#0A0A0A] text-[12px] font-medium hover:bg-white/90 transition-colors cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : filteredRepos.length === 0 ? (
          <div className="rounded-[22px] bg-[#141414] hairline px-6 py-14 text-center">
            <div className="text-[14px] font-medium text-white mb-1.5">
              No repositories match your filters
            </div>
            <p className="text-[12.5px] text-[#8E8E93] mb-4">
              Try clearing your search query or switching visibility and status
              filters.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="h-8 px-4 rounded-full bg-white text-[#0A0A0A] text-[12px] font-medium hover:bg-white/90 transition-colors cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : layoutMode === "cards" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredRepos.map((repo) => (
              <RepoCard
                key={repo.id}
                repo={repo}
                isPromoted={promotedRepoId === repo.id}
                isStartingIndex={startingRepoId === repo.id}
                onInspect={setActiveDrawerRepoId}
                onStartIndex={handleStartIndex}
                onOpenChat={handleOpenChat}
              />
            ))}
          </div>
        ) : layoutMode === "list" ? (
          <div className="rounded-[22px] bg-[#141414] hairline overflow-hidden divide-y divide-white/[0.06]">
            {filteredRepos.map((repo) => (
              <RepoListRow
                key={repo.id}
                repo={repo}
                isStartingIndex={startingRepoId === repo.id}
                onInspect={setActiveDrawerRepoId}
                onStartIndex={handleStartIndex}
                onOpenChat={handleOpenChat}
              />
            ))}
          </div>
        ) : (
          /* SMART (HYBRID) MODE */
          <div className="space-y-7">
            {readyRepos.length > 0 && (
              <div className="space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h2 className="text-[14px] font-semibold text-white">
                      Indexed &amp; ready
                    </h2>
                    <span className="px-2 py-0.5 rounded-full bg-[#16221C] border border-[#3FA676]/25 text-[11px] font-mono text-[#75C49E] tabular-nums">
                      {readyRepos.length}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {readyRepos.map((repo) => (
                    <RepoCard
                      key={repo.id}
                      repo={repo}
                      isPromoted={promotedRepoId === repo.id}
                      isStartingIndex={startingRepoId === repo.id}
                      onInspect={setActiveDrawerRepoId}
                      onStartIndex={handleStartIndex}
                      onOpenChat={handleOpenChat}
                    />
                  ))}
                </div>
              </div>
            )}

            {readyRepos.length > 0 && availableRepos.length > 0 && (
              <SignatureRule className="my-6" />
            )}

            {availableRepos.length > 0 && (
              <div className="space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h2 className="text-[14px] font-semibold text-white">
                      Available on GitHub
                    </h2>
                    <span className="px-2 py-0.5 rounded-full bg-[#1A1A1A] border border-white/10 text-[11px] font-mono text-[#8E8E93] tabular-nums">
                      {availableRepos.length}
                    </span>
                  </div>
                  <span className="text-[12px] text-[#636366]">
                    Click Index to parse AST &amp; enable cited chat
                  </span>
                </div>
                <div className="rounded-[22px] bg-[#141414] hairline overflow-hidden divide-y divide-white/[0.06]">
                  {availableRepos.map((repo) => (
                    <RepoListRow
                      key={repo.id}
                      repo={repo}
                      isStartingIndex={startingRepoId === repo.id}
                      onInspect={setActiveDrawerRepoId}
                      onStartIndex={handleStartIndex}
                      onOpenChat={handleOpenChat}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <RepoInspectorDrawer
        repoId={activeDrawerRepoId}
        fallbackRepo={activeDrawerRepo}
        isStartingIndex={
          activeDrawerRepoId !== null && startingRepoId === activeDrawerRepoId
        }
        onClose={() => setActiveDrawerRepoId(null)}
        onStartIndex={handleStartIndex}
        onOpenChat={handleOpenChat}
      />

      <RepoCommandPalette
        open={cmdOpen}
        repos={ownerScopedRepos}
        owners={owners}
        onClose={() => setCmdOpen(false)}
        onInspectRepo={setActiveDrawerRepoId}
        onSetVisibility={setVisibilityFilter}
        onSetLayout={handleLayoutChange}
        onSelectOwner={(owner) => {
          setSelectedOwner(owner);
          setActiveDrawerRepoId(null);
        }}
        onSyncGitHub={() => refreshRepos.mutate()}
      />
    </div>
  );
}
