"use client";

import * as React from "react";
import type { Repository } from "@/lib/api";
import type { LayoutMode, VisibilityFilter } from "@/lib/constants/dashboard";
import type { OwnerOption } from "@/components/features/dashboard/dashboard-header";

interface CommandItem {
  id: string;
  group: string;
  label: string;
  hint: string;
  action: () => void;
}

interface RepoCommandPaletteProps {
  open: boolean;
  repos: Repository[];
  owners: OwnerOption[];
  onClose: () => void;
  onInspectRepo: (repoId: string) => void;
  onSetVisibility: (v: VisibilityFilter) => void;
  onSetLayout: (m: LayoutMode) => void;
  onSelectOwner: (owner: string) => void;
  onSyncGitHub: () => void;
}

export function RepoCommandPalette({
  open,
  repos,
  owners,
  onClose,
  onInspectRepo,
  onSetVisibility,
  onSetLayout,
  onSelectOwner,
  onSyncGitHub,
}: RepoCommandPaletteProps) {
  const [query, setQuery] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (!open) return;
    setQuery("");
    const timer = setTimeout(() => inputRef.current?.focus(), 30);
    return () => clearTimeout(timer);
  }, [open]);

  const items = React.useMemo<CommandItem[]>(() => {
    const q = query.trim().toLowerCase();
    const all: CommandItem[] = [
      ...repos.map((r) => ({
        id: `repo-${r.id}`,
        group: "Repositories",
        label: r.fullName,
        hint: `${r.isPrivate ? "Private" : "Public"} · ${
          r.indexStatus === "READY"
            ? "Indexed"
            : r.indexStatus === "INDEXING"
              ? "Indexing"
              : r.indexStatus === "FAILED"
                ? "Failed"
                : "Not indexed"
        }`,
        action: () => onInspectRepo(r.id),
      })),
      {
        id: "vis-all",
        group: "Visibility",
        label: "Show all repositories",
        hint: "All",
        action: () => onSetVisibility("all"),
      },
      {
        id: "vis-public",
        group: "Visibility",
        label: "Filter Public repositories",
        hint: "Public",
        action: () => onSetVisibility("public"),
      },
      {
        id: "vis-private",
        group: "Visibility",
        label: "Filter Private repositories",
        hint: "Private",
        action: () => onSetVisibility("private"),
      },
      {
        id: "layout-smart",
        group: "Layout",
        label: "Switch to Smart (Hybrid) layout",
        hint: "Smart",
        action: () => onSetLayout("smart"),
      },
      {
        id: "layout-cards",
        group: "Layout",
        label: "Switch to Cards layout",
        hint: "Cards",
        action: () => onSetLayout("cards"),
      },
      {
        id: "layout-list",
        group: "Layout",
        label: "Switch to List layout",
        hint: "List",
        action: () => onSetLayout("list"),
      },
      ...owners.map(({ owner }) => ({
        id: `owner-${owner}`,
        group: "Account",
        label: `Filter GitHub owner: ${owner}`,
        hint: "Owner",
        action: () => onSelectOwner(owner),
      })),
      {
        id: "sync-github",
        group: "Sync",
        label: "Sync repositories from GitHub",
        hint: "Sync",
        action: onSyncGitHub,
      },
    ];

    if (!q) return all;
    return all.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q),
    );
  }, [
    query,
    repos,
    owners,
    onInspectRepo,
    onSetVisibility,
    onSetLayout,
    onSelectOwner,
    onSyncGitHub,
  ]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-start justify-center pt-[14vh] p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-[20px] bg-[#141414] hairline-strong shadow-[0_24px_64px_rgba(0,0,0,0.9)] overflow-hidden animate-swap"
      >
        <div className="flex items-center gap-2.5 px-4 h-12 border-b border-white/[0.08]">
          <svg
            className="w-4 h-4 text-[#8E8E93] shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search repos, filter visibility, switch layout or owner..."
            className="w-full bg-transparent text-[13.5px] text-white placeholder-[#636366] focus:outline-none"
          />
          <span className="px-1.5 py-0.5 rounded bg-[#202020] text-[10.5px] font-mono text-[#636366]">
            ESC
          </span>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {items.length === 0 ? (
            <div className="p-6 text-center text-[12.5px] text-[#636366]">
              No matching commands or repositories.
            </div>
          ) : (
            items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onClose();
                  item.action();
                }}
                className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-[#202020] transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-[13px] text-white truncate">
                    {item.label}
                  </div>
                  <div className="text-[11px] text-[#636366]">{item.group}</div>
                </div>
                <span className="px-2 py-0.5 rounded bg-[#242424] text-[10.5px] font-mono text-[#8E8E93] shrink-0">
                  {item.hint}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
