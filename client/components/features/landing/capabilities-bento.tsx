"use client";

import * as React from "react";
import { BotMascot } from "@/components/brand/bot-mascot";
import { SignatureRule } from "@/components/brand/signature-rule";

const AST_SYMBOLS = [
  {
    name: "AcquireIdempotencyLock",
    file: "store/redis_lock.go:18",
    latency: "14ms",
  },
  { name: "VerifyAndRotate", file: "auth/jwt_rotate.go:19", latency: "19ms" },
  {
    name: "PublishToDeadLetter",
    file: "orders/retry_saga.go:104",
    latency: "22ms",
  },
];

const BLAST_CALLERS = [
  {
    service: "ledger-worker",
    file: "ledger/settle.go:89",
    risk: "High · direct read",
  },
  {
    service: "api-gateway",
    file: "handlers/invoice.go:54",
    risk: "Medium · serializer",
  },
  {
    service: "analytics-etl",
    file: "jobs/revenue.py:112",
    risk: "Low · nullable cast",
  },
];

type SurfaceTab = "web" | "pr" | "mcp";

export function CapabilitiesBento() {
  const [selectedSymbol, setSelectedSymbol] = React.useState(0);
  const [hoveredCaller, setHoveredCaller] = React.useState(0);
  const [surfaceTab, setSurfaceTab] = React.useState<SurfaceTab>("web");

  return (
    <section
      id="capabilities"
      className="w-full max-w-[1160px] mx-auto px-6 sm:px-8 py-20 sm:py-24"
    >
      <SignatureRule className="mb-10" />

      <div className="max-w-2xl mb-12">
        <div className="text-[12.5px] text-[#8E8E93] mb-3">
          What CodeAtlas can do
        </div>
        <h2 className="text-[36px] sm:text-[46px] font-semibold leading-[1.07] tracking-editorial text-white mb-4">
          Everything you&apos;d want in a teammate.
        </h2>
        <p className="text-[15.5px] leading-relaxed text-[#8E8E93]">
          Give each Bot a repository scope, and add more as your architecture
          grows. They re-index on every git push and answer with exact source
          proof 24/7.
        </p>
      </div>

      {/* 2×2 Feature Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Card 1: Auto-index on push */}
        <div className="rounded-[28px] bg-[#141414] hairline p-6 sm:p-7 flex flex-col justify-between">
          <div className="mb-6">
            <h3 className="text-[21px] font-semibold tracking-editorial text-white mb-2">
              Bots stay synced on every git push
            </h3>
            <p className="text-[14px] text-[#8E8E93] leading-relaxed">
              Webhooks detect changed files and incrementally refresh only the
              affected AST nodes in seconds.
            </p>
          </div>

          <div className="space-y-3">
            <div className="rounded-2xl bg-[#1A1A1A] hairline-subtle p-4">
              <div className="flex items-center gap-2 mb-2">
                <BotMascot botId="index" className="w-5 h-5" />
                <span className="text-[12.5px] font-medium text-white">
                  Index Bot
                </span>
                <span className="text-[11.5px] text-[#636366]">8:02 AM</span>
              </div>
              <p className="text-[13px] text-[#D4D4D8] leading-relaxed">
                Morning! Four repositories received commits overnight, so I
                rebuilt their AST graphs and refreshed 1,284 symbol citations.
              </p>
            </div>

            <div className="rounded-2xl bg-[#1A1A1A] hairline-subtle p-4 space-y-2.5">
              {[
                "acme/api-gateway",
                "acme/billing-core",
                "acme/auth-service",
                "acme/order-service",
              ].map((repo) => (
                <div
                  key={repo}
                  className="flex items-center gap-2.5 text-[13px] font-mono text-white/90"
                >
                  <span className="w-4 h-4 rounded-full bg-[#22C55E] flex items-center justify-center shrink-0">
                    <svg
                      className="w-2.5 h-2.5 text-[#0A0A0A]"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={3.5}
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </span>
                  <span>{repo}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Card 2: Dedicated AST Parser Sandbox */}
        <div className="rounded-[28px] bg-[#141414] hairline p-6 sm:p-7 flex flex-col justify-between">
          <div className="mb-6">
            <h3 className="text-[21px] font-semibold tracking-editorial text-white mb-2">
              Every repo gets its own AST index
            </h3>
            <p className="text-[14px] text-[#8E8E93] leading-relaxed">
              Click any symbol below to inspect how CodeAtlas resolves exact
              definitions without hallucinating line numbers.
            </p>
          </div>

          <div className="rounded-2xl bg-[#1A1A1A] hairline-subtle p-4">
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="text-[13px] font-medium text-white">
                  AST Sandbox
                </div>
                <div className="text-[12px] text-[#8E8E93]">
                  Verifying symbol signatures across main.
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#2A2213] border border-[#F59E0B]/30 text-[11px] font-medium text-[#FBBF24]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FBBF24]" />
                Working
              </span>
            </div>

            <div className="rounded-xl bg-[#121212] hairline overflow-hidden">
              <div className="px-3.5 py-2 border-b border-white/[0.06] text-center text-[11px] font-mono text-[#8E8E93]">
                github.com/acme/core-mesh
              </div>
              <div className="divide-y divide-white/[0.06]">
                {AST_SYMBOLS.map((sym, idx) => {
                  const active = idx === selectedSymbol;
                  return (
                    <button
                      key={sym.name}
                      type="button"
                      onClick={() => setSelectedSymbol(idx)}
                      className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                        active ? "bg-white/[0.05]" : "hover:bg-white/[0.02]"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                            active ? "bg-[#52D1B8]" : "bg-[#EF4444]"
                          }`}
                        />
                        <span className="text-[12.5px] font-mono text-white truncate">
                          {sym.name}
                        </span>
                      </div>
                      <span className="text-[11px] font-mono text-[#636366] shrink-0">
                        {sym.latency}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="px-3.5 py-2 bg-[#161616] border-t border-white/[0.06] text-[11px] font-mono text-[#60A5FA]">
                Pinned → {AST_SYMBOLS[selectedSymbol].file}
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Cross-repo blast radius */}
        <div className="rounded-[28px] bg-[#141414] hairline p-6 sm:p-7 flex flex-col justify-between">
          <div className="mb-6">
            <h3 className="text-[21px] font-semibold tracking-editorial text-white mb-2">
              See cross-repo blast radius instantly
            </h3>
            <p className="text-[14px] text-[#8E8E93] leading-relaxed">
              Hover any caller to trace downstream services before changing a
              shared API or protobuf schema.
            </p>
          </div>

          <div className="rounded-2xl bg-[#1A1A1A] hairline-subtle p-4 space-y-2">
            <div className="text-[11.5px] font-mono text-[#8E8E93] mb-2">
              Callers of proto/billing.proto · amount_cents
            </div>
            {BLAST_CALLERS.map((caller, idx) => {
              const active = idx === hoveredCaller;
              return (
                <div
                  key={caller.service}
                  onMouseEnter={() => setHoveredCaller(idx)}
                  className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border transition-all cursor-default ${
                    active
                      ? "bg-[#222222] border-white/15"
                      : "bg-[#141414] border-white/[0.05]"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-[13px] font-mono text-white truncate">
                      {caller.service}
                    </div>
                    <div className="text-[11.5px] font-mono text-[#60A5FA] truncate">
                      {caller.file}
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-md bg-[#262626] text-[11px] text-[#A1A1AA] shrink-0">
                    {caller.risk}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Card 4: Works where engineers ship (Surface Tabs) */}
        <div className="rounded-[28px] bg-[#141414] hairline p-6 sm:p-7 flex flex-col justify-between">
          <div className="mb-6">
            <h3 className="text-[21px] font-semibold tracking-editorial text-white mb-2">
              Works everywhere your team ships
            </h3>
            <p className="text-[14px] text-[#8E8E93] leading-relaxed">
              Query your indexed graph from the web workspace, pull request
              reviews, or directly inside your IDE via MCP.
            </p>
          </div>

          <div className="rounded-2xl bg-[#1A1A1A] hairline-subtle p-4">
            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#121212] hairline mb-4">
              {(
                [
                  { id: "web", label: "Web Chat" },
                  { id: "pr", label: "GitHub PR" },
                  { id: "mcp", label: "MCP / IDE" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSurfaceTab(tab.id)}
                  className={`px-3.5 py-1 rounded-full text-[12px] font-medium transition-colors cursor-pointer ${
                    surfaceTab === tab.id
                      ? "bg-white text-[#0A0A0A]"
                      : "text-[#8E8E93] hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div
              key={surfaceTab}
              className="rounded-xl bg-[#121212] hairline p-3.5 animate-swap"
            >
              {surfaceTab === "web" && (
                <div className="space-y-2 text-[12.5px]">
                  <div className="text-white font-medium">
                    Scoped multi-repo chat
                  </div>
                  <p className="text-[#8E8E93] leading-relaxed">
                    Select any subset of indexed repos, stream reasoning steps,
                    and open commit-pinned citations inline.
                  </p>
                </div>
              )}
              {surfaceTab === "pr" && (
                <div className="space-y-2 text-[12.5px]">
                  <div className="font-mono text-[#52D1B8]">
                    codeatlas-bot commented on PR #814
                  </div>
                  <p className="text-[#8E8E93] leading-relaxed">
                    ⚠ Renaming{" "}
                    <span className="font-mono text-white">amount_cents</span>{" "}
                    breaks{" "}
                    <span className="font-mono text-[#60A5FA]">
                      ledger/settle.go:89
                    </span>
                    .
                  </p>
                </div>
              )}
              {surfaceTab === "mcp" && (
                <pre className="text-[11.5px] font-mono text-[#D4D4D8] overflow-x-auto leading-relaxed">
                  {`{
  "mcpServers": {
    "codeatlas": { "url": "https://mcp.codeatlas.dev/sse" }
  }
}`}
                </pre>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
