"use client";

import * as React from "react";
import { BotMascot } from "@/components/brand/bot-mascot";
import {
  AUTH_BOT_PREVIEWS,
  BOT_IDS,
  PREVIEW_REPOSITORIES,
  type BotCitation,
  type BotId,
} from "@/lib/constants/auth-preview";

export function BotPreviewShowcase() {
  const [activeBotId, setActiveBotId] = React.useState<BotId>("index");
  const [activeCitation, setActiveCitation] =
    React.useState<BotCitation | null>(null);

  const activeBot = AUTH_BOT_PREVIEWS[activeBotId];

  const handleSelectBot = (botId: BotId) => {
    setActiveBotId(botId);
    setActiveCitation(null);
  };

  return (
    <section className="lg:col-span-7 w-full">
      <div className="rounded-[28px] bg-[#141414] hairline p-5 sm:p-7">
        {/* Interactive 5-Bot Selector Row */}
        <div
          className="grid grid-cols-5 gap-2 sm:gap-2.5 mb-5"
          role="tablist"
          aria-label="Select a CodeAtlas Bot"
        >
          {BOT_IDS.map((id) => {
            const bot = AUTH_BOT_PREVIEWS[id];
            const isActive = id === activeBotId;

            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectBot(id)}
                className={`group flex flex-col items-center gap-2 p-2.5 sm:p-3 rounded-2xl transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#202020] border border-white/15"
                    : "bg-transparent border border-transparent hover:bg-white/[0.03]"
                }`}
              >
                <div className="bot-mascot">
                  <BotMascot botId={id} className="w-9 h-9 sm:w-10 sm:h-10" />
                </div>
                <span
                  className={`text-[11px] font-medium truncate max-w-full ${
                    isActive
                      ? "text-white"
                      : "text-[#8E8E93] group-hover:text-white/80"
                  }`}
                >
                  {bot.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Nested Chat Thread Canvas */}
        <div className="rounded-2xl bg-[#1A1A1A] hairline-subtle p-4 sm:p-5 mb-4">
          {/* Centered Active Bot Pill */}
          <div className="flex justify-center mb-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#242424] hairline text-[12px] font-medium text-white">
              <BotMascot botId={activeBotId} className="w-4 h-4" />
              <span>{activeBot.name}</span>
            </div>
          </div>

          {/* Conversation Thread */}
          <div key={activeBotId} className="space-y-4">
            <div className="flex justify-end animate-swap">
              <div className="relative max-w-[85%] rounded-full bg-white text-[#0A0A0A] px-4 py-2 text-[13px] font-medium leading-snug">
                {activeBot.userMsg}
              </div>
            </div>

            <div className="text-center text-[11px] text-[#636366]">
              {activeBot.timestamp}
            </div>

            <div className="flex justify-start animate-swap">
              <div className="max-w-[92%] rounded-2xl bg-[#242424] hairline-subtle px-4 py-3 text-[13px] text-[#E5E5EA] leading-[1.58]">
                {activeBot.botMsgParts.map((part, idx) =>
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
                )}
              </div>
            </div>
          </div>

          {/* Interactive Commit-Pinned Code Line Preview */}
          {activeCitation && (
            <div
              key={`${activeBotId}-${activeCitation.file}`}
              className="mt-4 rounded-xl bg-[#121212] hairline p-3.5 animate-swap"
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-[11.5px] font-mono text-[#60A5FA] truncate">
                    {activeCitation.file}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-[#202020] text-[10px] font-mono text-[#8E8E93]">
                    @{activeCitation.sha}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveCitation(null)}
                  className="text-[11px] text-[#636366] hover:text-white transition-colors cursor-pointer"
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

        {/* Nested Repository Indexing Status Card + Floating Bot Callout */}
        <div className="relative pb-10 sm:pb-8">
          <div className="rounded-2xl bg-[#1A1A1A] hairline-subtle p-4 sm:p-5">
            <div className="text-[11.5px] text-[#636366] mb-3.5">
              Connected repositories · indexed automatically
            </div>

            <div className="divide-y divide-white/[0.06]">
              {PREVIEW_REPOSITORIES.map((repo) => (
                <div
                  key={repo.name}
                  className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0"
                >
                  <span className="text-[13px] font-mono text-white/90">
                    {repo.name}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-md bg-[#262626] text-[11px] font-medium text-[#A1A1AA]">
                    {repo.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Floating Elevated Bot Callout Card */}
          <div className="absolute right-3 sm:right-5 bottom-0 max-w-[300px] sm:max-w-[320px] rounded-2xl bg-[#222222] border border-white/[0.12] px-4 py-3 shadow-[0_14px_34px_rgba(0,0,0,0.65)]">
            <div
              key={activeBotId}
              className="flex items-start gap-2.5 animate-swap"
            >
              <BotMascot botId={activeBotId} className="w-5 h-5 mt-0.5" />
              <div className="min-w-0">
                <div className="text-[12.5px] font-medium text-white leading-tight mb-1">
                  {activeBot.name}
                </div>
                <p className="text-[12px] text-[#8E8E93] leading-snug">
                  {activeBot.callout}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
