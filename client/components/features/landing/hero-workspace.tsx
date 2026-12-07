"use client";

import * as React from "react";
import { BotMascot, type AllBotId } from "@/components/brand/bot-mascot";
import {
  WORKSPACE_BOTS,
  type CodeCitation,
  type MessagePart,
} from "@/lib/constants/landing";
import { useLandingModals } from "@/components/features/landing/landing-modals";

export function HeroWorkspace() {
  const { openOAuth, openDemo, showToast } = useLandingModals();

  const [activeBotId, setActiveBotId] = React.useState<AllBotId>("index");
  const [activeCitation, setActiveCitation] =
    React.useState<CodeCitation | null>(null);
  const [showIndexerPopover, setShowIndexerPopover] = React.useState(false);
  const [quickRepoInput, setQuickRepoInput] = React.useState("");
  const [indexedApprovalMap, setIndexedApprovalMap] = React.useState<
    Record<string, "idle" | "indexing" | "done">
  >({});
  const [progressMap, setProgressMap] = React.useState<Record<string, number>>(
    {},
  );

  const activeBot =
    WORKSPACE_BOTS.find((b) => b.id === activeBotId) ?? WORKSPACE_BOTS[0];
  const featuredBots = WORKSPACE_BOTS.filter((b) => b.featured);
  const secondaryBots = WORKSPACE_BOTS.filter((b) => !b.featured);
  const approvalState = indexedApprovalMap[activeBot.id] ?? "idle";
  const progress = progressMap[activeBot.id] ?? 0;

  const handleSelectBot = (id: AllBotId) => {
    setActiveBotId(id);
    setActiveCitation(null);
  };

  const handleApproveIndex = () => {
    if (approvalState !== "idle") return;
    const id = activeBot.id;
    setIndexedApprovalMap((prev) => ({ ...prev, [id]: "indexing" }));
    setProgressMap((prev) => ({ ...prev, [id]: 15 }));

    const steps = [38, 66, 89, 100];
    steps.forEach((pct, idx) => {
      setTimeout(
        () => {
          setProgressMap((prev) => ({ ...prev, [id]: pct }));
          if (pct === 100) {
            setIndexedApprovalMap((prev) => ({ ...prev, [id]: "done" }));
            showToast(
              `${activeBot.approvalRepo} indexed (${activeBot.approvalFiles} files).`,
            );
          }
        },
        (idx + 1) * 320,
      );
    });
  };

  const handleQuickAddRepo = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const repo = quickRepoInput.trim() || "acme/payments-v2";
    setQuickRepoInput("");
    setShowIndexerPopover(false);
    showToast(`Queued ${repo} for AST indexing.`);
  };

  const renderMessageParts = (parts: MessagePart[]) =>
    parts.map((part, idx) =>
      typeof part === "string" ? (
        <React.Fragment key={idx}>{part}</React.Fragment>
      ) : (
        <button
          key={part.cite}
          type="button"
          onClick={() => setActiveCitation(part)}
          className="text-[#60A5FA] hover:text-[#93C5FD] font-mono text-[12.5px] underline decoration-[#60A5FA]/35 underline-offset-2 transition-colors cursor-pointer"
        >
          {part.cite}
        </button>
      ),
    );

  return (
    <section className="w-full max-w-[1160px] mx-auto px-6 sm:px-8 pt-10 pb-20 sm:pt-14 sm:pb-24">
      {/* Split Editorial Hero Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start mb-12 sm:mb-14">
        <div className="lg:col-span-7">
          <h1 className="text-[42px] sm:text-[56px] font-semibold leading-[1.03] tracking-editorial text-white mb-7">
            AI teammates
            <br />
            for your codebase.
          </h1>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={openOAuth}
              className="h-11 px-6 rounded-full bg-white text-[#0A0A0A] text-[14px] font-medium hover:bg-white/90 active:scale-[0.99] transition-all cursor-pointer"
            >
              Connect GitHub
            </button>
            <button
              type="button"
              onClick={openDemo}
              className="h-11 px-6 rounded-full bg-transparent border border-white/15 text-white text-[14px] font-medium hover:bg-white/[0.04] hover:border-white/25 active:scale-[0.99] transition-all cursor-pointer"
            >
              Get a demo
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 lg:pt-3">
          <p className="text-[16px] sm:text-[17px] leading-[1.58] text-[#8E8E93]">
            <span className="text-white font-medium">
              Bots work across your entire GitHub org,
            </span>{" "}
            index every repository on push, map AST dependencies, and answer
            with commit-pinned line citations.
          </p>
        </div>
      </div>

      {/* Interactive macOS Workspace Window */}
      <div className="rounded-[24px] bg-[#141414] hairline overflow-hidden shadow-[0_30px_90px_rgba(0,0,0,0.65)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[540px]">
          {/* Left Bot Sidebar */}
          <aside className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-white/[0.07] p-4 sm:p-5 flex flex-col relative">
            {/* macOS Traffic Lights + Search & Quick Index (+) */}
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2" aria-hidden="true">
                <span className="w-3 h-3 rounded-full bg-[#FF5F56]" />
                <span className="w-3 h-3 rounded-full bg-[#FFBD2E]" />
                <span className="w-3 h-3 rounded-full bg-[#27C93F]" />
              </div>

              <div className="flex items-center gap-1.5 relative">
                <button
                  type="button"
                  onClick={() =>
                    showToast("Press ⌘K inside CodeAtlas to search symbols.")
                  }
                  aria-label="Search repositories"
                  className="w-8 h-8 rounded-full bg-[#1E1E1E] hairline text-[#8E8E93] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <svg
                    className="w-3.5 h-3.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-3.5-3.5" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => setShowIndexerPopover((prev) => !prev)}
                  aria-label="Quick index repository"
                  aria-expanded={showIndexerPopover}
                  className={`w-8 h-8 rounded-full hairline flex items-center justify-center transition-colors cursor-pointer ${
                    showIndexerPopover
                      ? "bg-white text-[#0A0A0A]"
                      : "bg-[#1E1E1E] text-[#8E8E93] hover:text-white"
                  }`}
                >
                  <svg
                    className="w-3.5 h-3.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.2}
                  >
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </button>

                {/* Quick Repo Indexer Popover */}
                {showIndexerPopover && (
                  <form
                    onSubmit={handleQuickAddRepo}
                    className="absolute right-0 top-10 z-20 w-64 rounded-2xl bg-[#1E1E1E] border border-white/14 p-3 shadow-[0_16px_40px_rgba(0,0,0,0.8)] animate-swap"
                  >
                    <div className="text-[11px] font-medium text-[#8E8E93] mb-2">
                      Quick index a GitHub repo
                    </div>
                    <input
                      type="text"
                      value={quickRepoInput}
                      onChange={(e) => setQuickRepoInput(e.target.value)}
                      placeholder="owner/repository"
                      className="w-full h-8 px-3 rounded-lg bg-[#121212] border border-white/10 text-[12px] font-mono text-white placeholder-[#636366] focus:outline-none focus:border-white/30 mb-2"
                    />
                    <button
                      type="submit"
                      className="w-full h-8 rounded-lg bg-white text-[#0A0A0A] text-[12px] font-medium hover:bg-white/90 transition-colors cursor-pointer"
                    >
                      Index repository
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Top 3 Featured Bots Grid */}
            <div className="grid grid-cols-3 gap-2 mb-5">
              {featuredBots.map((bot) => {
                const isActive = bot.id === activeBotId;
                return (
                  <button
                    key={bot.id}
                    type="button"
                    onClick={() => handleSelectBot(bot.id)}
                    className={`flex flex-col items-center gap-2 p-3 rounded-2xl transition-all cursor-pointer ${
                      isActive
                        ? "bg-[#222222] border border-white/12"
                        : "bg-transparent border border-transparent hover:bg-white/[0.03]"
                    }`}
                  >
                    <div className="bot-mascot">
                      <BotMascot botId={bot.id} className="w-11 h-11" />
                    </div>
                    <span
                      className={`text-[11.5px] font-medium truncate max-w-full ${
                        isActive ? "text-white" : "text-[#8E8E93]"
                      }`}
                    >
                      {bot.name}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Secondary Bots List */}
            <div className="space-y-1">
              {secondaryBots.map((bot) => {
                const isActive = bot.id === activeBotId;
                return (
                  <button
                    key={bot.id}
                    type="button"
                    onClick={() => handleSelectBot(bot.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-left transition-all cursor-pointer ${
                      isActive
                        ? "bg-[#222222] border border-white/12"
                        : "border border-transparent hover:bg-white/[0.03]"
                    }`}
                  >
                    <div className="bot-mascot shrink-0">
                      <BotMascot botId={bot.id} className="w-8 h-8" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[13px] font-medium text-white truncate">
                        {bot.name}
                      </div>
                      <div className="text-[12px] text-[#636366] truncate">
                        {bot.preview}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right Active Chat Pane */}
          <div className="lg:col-span-8 p-4 sm:p-6 flex flex-col justify-between bg-[#121212]">
            <div>
              {/* Top Pill + Share */}
              <div className="flex items-center justify-between mb-6">
                <div className="w-14 hidden sm:block" />
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1E1E1E] hairline text-[12.5px] font-medium text-white">
                  <BotMascot botId={activeBot.id} className="w-4 h-4" />
                  <span>{activeBot.name}</span>
                </div>
                <button
                  type="button"
                  onClick={() => showToast("Permalink copied to clipboard.")}
                  className="px-3.5 py-1.5 rounded-full bg-[#1E1E1E] hairline text-[12px] text-[#A1A1AA] hover:text-white transition-colors cursor-pointer"
                >
                  Share
                </button>
              </div>

              {/* Chat Thread */}
              <div key={activeBot.id} className="space-y-4">
                <div className="text-center text-[11px] text-[#636366]">
                  {activeBot.timestamp}
                </div>

                {/* Bot Opening Bubble */}
                <div className="flex justify-start animate-swap">
                  <div className="max-w-[88%] rounded-2xl bg-[#1F1F1F] hairline-subtle px-4 py-3 text-[13.5px] text-[#E5E5EA] leading-[1.58]">
                    {renderMessageParts(activeBot.openingMsg)}
                  </div>
                </div>

                {/* User White Pill Bubble */}
                <div className="flex justify-end animate-swap">
                  <div className="max-w-[82%] rounded-full bg-white text-[#0A0A0A] px-4 py-2 text-[13.5px] font-medium leading-snug">
                    {activeBot.userReply}
                  </div>
                </div>

                {/* Bot Follow-up Bubble */}
                <div className="flex justify-start animate-swap">
                  <div className="max-w-[88%] rounded-2xl bg-[#1F1F1F] hairline-subtle px-4 py-3 text-[13.5px] text-[#E5E5EA] leading-[1.58]">
                    {renderMessageParts(activeBot.followUpMsg)}
                  </div>
                </div>

                {/* Verified Checklist Bubble */}
                <div className="flex justify-start animate-swap">
                  <div className="max-w-[88%] rounded-2xl bg-[#1F1F1F] hairline-subtle px-4 py-3 space-y-1.5 text-[12.5px] text-[#D4D4D8] font-mono">
                    {activeBot.checklist.map((item) => (
                      <div key={item} className="flex items-start gap-2">
                        <span className="text-[#22C55E]">✓</span>
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Inline Commit-Pinned Citation Drawer */}
                {activeCitation && (
                  <div className="rounded-2xl bg-[#0D0D0D] border border-white/12 p-4 animate-swap">
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[12px] font-mono text-[#60A5FA] truncate">
                          {activeCitation.file}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-[#1E1E1E] text-[10.5px] font-mono text-[#8E8E93]">
                          @{activeCitation.sha}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveCitation(null)}
                        className="text-[11.5px] text-[#636366] hover:text-white cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                    <pre className="text-[11.5px] font-mono text-[#D4D4D8] leading-relaxed overflow-x-auto">
                      {activeCitation.code}
                    </pre>
                  </div>
                )}
              </div>
            </div>

            {/* Interactive "Needs your OK" Indexing Approval Card */}
            <div className="mt-5 rounded-2xl bg-[#1A1A1A] border border-white/10 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[11px] font-medium text-[#8E8E93] mb-0.5">
                    Needs your OK ·{" "}
                    <span className="font-mono text-white">
                      {activeBot.approvalRepo}
                    </span>
                  </div>
                  <p className="text-[13px] text-[#D4D4D8]">
                    {activeBot.approvalSummary}
                  </p>
                </div>

                {approvalState === "idle" && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleApproveIndex}
                      className="h-8 px-4 rounded-full bg-white text-[#0A0A0A] text-[12.5px] font-medium hover:bg-white/90 transition-colors cursor-pointer"
                    >
                      Approve &amp; index
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        showToast(`Skipped indexing ${activeBot.approvalRepo}.`)
                      }
                      className="h-8 px-3.5 rounded-full border border-white/15 text-[12.5px] text-[#A1A1AA] hover:text-white hover:bg-white/[0.04] transition-colors cursor-pointer"
                    >
                      Later
                    </button>
                  </div>
                )}

                {approvalState === "done" && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#13261B] border border-[#22C55E]/30 text-[12px] text-[#4ADE80] font-medium">
                    <span>✓</span>
                    <span>Indexed ({activeBot.approvalFiles} files)</span>
                  </span>
                )}
              </div>

              {approvalState === "indexing" && (
                <div className="mt-3">
                  <div className="flex items-center justify-between text-[11px] font-mono text-[#8E8E93] mb-1.5">
                    <span>Parsing AST &amp; building symbol graph...</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#262626] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#52D1B8] transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
