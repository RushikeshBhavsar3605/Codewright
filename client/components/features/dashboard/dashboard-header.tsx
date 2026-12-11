"use client";

import * as React from "react";
import Link from "next/link";
import type { User } from "@/lib/api";
import { ALL_OWNERS_KEY } from "@/lib/constants/dashboard";

export interface OwnerOption {
  owner: string;
  count: number;
}

interface DashboardHeaderProps {
  user: User | undefined;
  owners: OwnerOption[];
  selectedOwner: string;
  totalRepoCount: number;
  isSyncing: boolean;
  isLoggingOut: boolean;
  onSelectOwner: (owner: string) => void;
  onResetFilters: () => void;
  onOpenCommandPalette: () => void;
  onSyncGitHub: () => void;
  onLogout: () => void;
}

export function DashboardHeader({
  user,
  owners,
  selectedOwner,
  totalRepoCount,
  isSyncing,
  isLoggingOut,
  onSelectOwner,
  onResetFilters,
  onOpenCommandPalette,
  onSyncGitHub,
  onLogout,
}: DashboardHeaderProps) {
  const [openMenu, setOpenMenu] = React.useState<"org" | "profile" | null>(
    null,
  );
  const headerRef = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const ownerDisplayLabel =
    selectedOwner === ALL_OWNERS_KEY
      ? owners.length === 1
        ? owners[0].owner
        : (user?.githubUsername ?? "all-accounts")
      : selectedOwner;

  const initials = (user?.displayName || user?.githubUsername || "CA")
    .slice(0, 2)
    .toUpperCase();

  const githubSettingsUrl =
    process.env.NEXT_PUBLIC_GITHUB_APP_SETTINGS_URL ||
    "https://github.com/settings/applications";

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 h-14 w-full bg-[#0A0A0A]/80 backdrop-blur-md border-b border-white/[0.08]"
    >
      <div className="w-full max-w-[1020px] mx-auto px-6 h-full flex items-center justify-between gap-3">
        {/* Left: CODEATLAS Wordmark + Divider + Owner/Org Switcher */}
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/dashboard"
            onClick={onResetFilters}
            className="text-[12.5px] font-bold tracking-[0.06em] uppercase text-white hover:opacity-90 transition-opacity shrink-0"
          >
            CODEATLAS
          </Link>

          <span
            className="h-3.5 w-[1px] bg-white/15 shrink-0"
            aria-hidden="true"
          />

          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenMenu((prev) => (prev === "org" ? null : "org"))
              }
              aria-expanded={openMenu === "org"}
              className="h-7 px-2.5 rounded-full bg-[#141414] hover:bg-[#1A1A1A] hairline flex items-center gap-1.5 text-[12px] text-white/90 transition-colors cursor-pointer"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#52D1B8]" />
              <span className="font-mono text-[11.5px] max-w-[140px] truncate">
                {ownerDisplayLabel}
              </span>
              <svg
                className="w-3 h-3 text-[#8E8E93]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden="true"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>

            {openMenu === "org" && (
              <div className="absolute left-0 top-9 z-50 w-56 rounded-2xl bg-[#141414] hairline-strong p-1.5 shadow-[0_18px_48px_rgba(0,0,0,0.85)] animate-swap">
                <div className="px-2.5 py-1.5 text-[10.5px] font-mono uppercase tracking-wider text-[#636366]">
                  GitHub Account
                </div>

                {owners.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      onSelectOwner(ALL_OWNERS_KEY);
                      setOpenMenu(null);
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-[12.5px] hover:bg-[#202020] transition-colors cursor-pointer ${
                      selectedOwner === ALL_OWNERS_KEY
                        ? "text-white"
                        : "text-[#8E8E93] hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className="font-mono">all-accounts</span>
                      <span className="text-[11px] font-mono text-[#636366] tabular-nums">
                        {totalRepoCount}
                      </span>
                    </span>
                    {selectedOwner === ALL_OWNERS_KEY && (
                      <span className="text-[#52D1B8] text-[11px] font-mono">
                        Active
                      </span>
                    )}
                  </button>
                )}

                {owners.map(({ owner, count }) => {
                  const isActive =
                    selectedOwner === owner ||
                    (selectedOwner === ALL_OWNERS_KEY && owners.length === 1);
                  return (
                    <button
                      key={owner}
                      type="button"
                      onClick={() => {
                        onSelectOwner(owner);
                        setOpenMenu(null);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-[12.5px] hover:bg-[#202020] transition-colors cursor-pointer ${
                        isActive
                          ? "text-white"
                          : "text-[#8E8E93] hover:text-white"
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span className="font-mono truncate">{owner}</span>
                        <span className="text-[11px] font-mono text-[#636366] tabular-nums shrink-0">
                          {count}
                        </span>
                      </span>
                      {isActive && (
                        <span className="text-[#52D1B8] text-[11px] font-mono shrink-0">
                          Active
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right: ⌘K Trigger, Sync GitHub, Account Menu */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setOpenMenu(null);
              onOpenCommandPalette();
            }}
            title="Command Palette (⌘K)"
            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-full bg-[#141414] hover:bg-[#1A1A1A] hairline text-[12px] text-[#8E8E93] hover:text-white transition-colors cursor-pointer"
          >
            <svg
              className="w-3.5 h-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <span className="font-mono text-[11px]">⌘K</span>
          </button>

          <button
            type="button"
            disabled={isSyncing}
            onClick={onSyncGitHub}
            className="h-8 px-3 rounded-full bg-[#141414] hover:bg-[#1A1A1A] hairline flex items-center gap-1.5 text-[12px] text-[#8E8E93] hover:text-white transition-colors cursor-pointer disabled:opacity-70"
          >
            <svg
              className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin-fast text-white" : ""}`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
              <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
              <path d="M16 16h5v5" />
            </svg>
            <span className="hidden sm:inline">
              {isSyncing ? "Syncing..." : "Sync GitHub"}
            </span>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenMenu((prev) => (prev === "profile" ? null : "profile"))
              }
              aria-label="Account menu"
              aria-expanded={openMenu === "profile"}
              className="h-8 pl-1 pr-2.5 rounded-full bg-[#141414] hover:bg-[#1A1A1A] hairline flex items-center gap-2 transition-colors cursor-pointer"
            >
              <span className="relative w-6 h-6 rounded-full bg-[#242424] flex items-center justify-center text-[10.5px] font-semibold text-white overflow-visible">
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
                <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#3FA676] ring-2 ring-[#141414]" />
              </span>
              <span className="hidden sm:inline text-[12px] font-mono text-white/90 max-w-[120px] truncate">
                @{user?.githubUsername ?? "account"}
              </span>
            </button>

            {openMenu === "profile" && (
              <div className="absolute right-0 top-10 z-50 w-52 rounded-2xl bg-[#141414] hairline-strong p-1.5 shadow-[0_18px_48px_rgba(0,0,0,0.85)] animate-swap">
                <div className="px-2.5 py-2 border-b border-white/[0.06] mb-1">
                  <div className="text-[12.5px] font-mono font-medium text-white truncate">
                    @{user?.githubUsername ?? "account"}
                  </div>
                  <div className="text-[11px] font-mono text-[#52D1B8] mt-0.5">
                    GitHub OAuth · Read-only
                  </div>
                </div>
                <a
                  href={githubSettingsUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setOpenMenu(null)}
                  className="block w-full text-left px-2.5 py-2 rounded-xl text-[12.5px] text-[#8E8E93] hover:text-white hover:bg-[#202020] transition-colors"
                >
                  Manage GitHub access
                </a>
                <button
                  type="button"
                  disabled={isLoggingOut}
                  onClick={() => {
                    setOpenMenu(null);
                    onLogout();
                  }}
                  className="w-full text-left px-2.5 py-2 rounded-xl text-[12.5px] text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer disabled:opacity-60"
                >
                  {isLoggingOut ? "Signing out..." : "Sign out"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
