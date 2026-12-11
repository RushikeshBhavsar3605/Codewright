"use client";

import * as React from "react";
import type {
  LayoutMode,
  SortOption,
  StatusFilter,
  VisibilityFilter,
} from "@/lib/constants/dashboard";

interface RepoToolbarProps {
  totalCount: number;
  publicCount: number;
  privateCount: number;
  visibilityFilter: VisibilityFilter;
  statusFilter: StatusFilter;
  layoutMode: LayoutMode;
  searchQuery: string;
  sortBy: SortOption;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  onVisibilityChange: (value: VisibilityFilter) => void;
  onStatusChange: (value: StatusFilter) => void;
  onLayoutChange: (value: LayoutMode) => void;
  onSearchChange: (value: string) => void;
  onSortChange: (value: SortOption) => void;
}

export function RepoToolbar({
  totalCount,
  publicCount,
  privateCount,
  visibilityFilter,
  statusFilter,
  layoutMode,
  searchQuery,
  sortBy,
  searchInputRef,
  onVisibilityChange,
  onStatusChange,
  onLayoutChange,
  onSearchChange,
  onSortChange,
}: RepoToolbarProps) {
  return (
    <div className="flex flex-col gap-3">
      {/* Row 1: Visibility + Status Filters on Left | 3-Way Layout Switcher on Right */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {/* Visibility Segmented Filter */}
          <div
            className="inline-flex items-center p-0.5 rounded-full bg-[#141414] hairline text-[12px]"
            role="group"
            aria-label="Filter by visibility"
          >
            <button
              type="button"
              onClick={() => onVisibilityChange("all")}
              className={`px-3 py-1.5 rounded-full font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                visibilityFilter === "all"
                  ? "bg-white text-[#0A0A0A]"
                  : "text-[#8E8E93] hover:text-white"
              }`}
            >
              <span>All</span>
              <span className="font-mono text-[11px] tabular-nums opacity-75">
                {totalCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onVisibilityChange("public")}
              className={`px-3 py-1.5 rounded-full font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                visibilityFilter === "public"
                  ? "bg-white text-[#0A0A0A]"
                  : "text-[#8E8E93] hover:text-white"
              }`}
            >
              <svg
                className="w-3.5 h-3.5 opacity-80"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
              <span>Public</span>
              <span className="font-mono text-[11px] tabular-nums opacity-75">
                {publicCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onVisibilityChange("private")}
              className={`px-3 py-1.5 rounded-full font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                visibilityFilter === "private"
                  ? "bg-white text-[#0A0A0A]"
                  : "text-[#8E8E93] hover:text-white"
              }`}
            >
              <svg
                className="w-3.5 h-3.5 opacity-80"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden="true"
              >
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <span>Private</span>
              <span className="font-mono text-[11px] tabular-nums opacity-75">
                {privateCount}
              </span>
            </button>
          </div>

          {/* Indexing Status Filter Pills */}
          <div
            className="inline-flex items-center p-0.5 rounded-full bg-[#141414] hairline text-[12px]"
            role="group"
            aria-label="Filter by indexing status"
          >
            <button
              type="button"
              onClick={() => onStatusChange("all")}
              className={`px-2.5 py-1.5 rounded-full font-medium transition-all cursor-pointer ${
                statusFilter === "all"
                  ? "bg-[#202020] text-white"
                  : "text-[#8E8E93] hover:text-white"
              }`}
            >
              All status
            </button>

            <button
              type="button"
              onClick={() => onStatusChange("indexed")}
              className={`px-2.5 py-1.5 rounded-full font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                statusFilter === "indexed"
                  ? "bg-[#202020] text-white"
                  : "text-[#8E8E93] hover:text-white"
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#3FA676]" />
              <span>Indexed</span>
            </button>

            <button
              type="button"
              onClick={() => onStatusChange("unindexed")}
              className={`px-2.5 py-1.5 rounded-full font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                statusFilter === "unindexed"
                  ? "bg-[#202020] text-white"
                  : "text-[#8E8E93] hover:text-white"
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full border border-[#8E8E93]" />
              <span>Not indexed</span>
            </button>
          </div>
        </div>

        {/* 3-Way Layout Switcher (Smart | Cards | List) */}
        <div
          className="inline-flex items-center p-0.5 rounded-full bg-[#141414] hairline text-[12px]"
          role="group"
          aria-label="Layout mode"
        >
          <button
            type="button"
            onClick={() => onLayoutChange("smart")}
            className={`px-3 py-1.5 rounded-full font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
              layoutMode === "smart"
                ? "bg-[#202020] text-white"
                : "text-[#8E8E93] hover:text-white"
            }`}
          >
            <svg
              className="w-3.5 h-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <line x1="3" y1="15" x2="21" y2="15" />
              <line x1="3" y1="20" x2="21" y2="20" />
            </svg>
            <span>Smart</span>
          </button>

          <button
            type="button"
            onClick={() => onLayoutChange("cards")}
            className={`px-3 py-1.5 rounded-full font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
              layoutMode === "cards"
                ? "bg-[#202020] text-white"
                : "text-[#8E8E93] hover:text-white"
            }`}
          >
            <svg
              className="w-3.5 h-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1.5" />
            </svg>
            <span>Cards</span>
          </button>

          <button
            type="button"
            onClick={() => onLayoutChange("list")}
            className={`px-3 py-1.5 rounded-full font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
              layoutMode === "list"
                ? "bg-[#202020] text-white"
                : "text-[#8E8E93] hover:text-white"
            }`}
          >
            <svg
              className="w-3.5 h-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <line x1="4" y1="6" x2="20" y2="6" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="18" x2="20" y2="18" />
            </svg>
            <span>List</span>
          </button>
        </div>
      </div>

      {/* Row 2: Search Input (with / shortcut & clear ×) + Sort Dropdown */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <div className="relative flex-1">
          <svg
            className="w-3.5 h-3.5 text-[#636366] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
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
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search repositories by name, description, or language..."
            className="w-full h-9 pl-9 pr-14 rounded-full bg-[#141414] hairline text-[12.5px] text-white placeholder-[#636366] focus:outline-none focus:border-white/25 transition-colors"
          />

          {searchQuery ? (
            <button
              type="button"
              onClick={() => {
                onSearchChange("");
                searchInputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#242424] hover:bg-[#303030] text-[#A1A1AA] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <svg
                className="w-3 h-3"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          ) : (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded bg-[#202020] text-[10px] font-mono text-[#636366] pointer-events-none">
              /
            </span>
          )}
        </div>

        <select
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value as SortOption)}
          aria-label="Sort repositories"
          className="h-9 px-3.5 rounded-full bg-[#141414] hairline text-[12px] text-[#8E8E93] hover:text-white focus:outline-none focus:border-white/25 cursor-pointer shrink-0"
        >
          <option value="recent" className="bg-[#141414] text-white">
            Sort: Recently indexed
          </option>
          <option value="name" className="bg-[#141414] text-white">
            Sort: Name (A–Z)
          </option>
          <option value="indexed" className="bg-[#141414] text-white">
            Sort: Indexed first
          </option>
        </select>
      </div>
    </div>
  );
}
