"use client";

import * as React from "react";
import { SignatureRule } from "@/components/brand/signature-rule";

const RAG_LAYERS = ["Repo Summary", "Folder Context", "Code Chunks"];
const CONTEXT_ROWS = [
  ["auth/middleware.go", "Chunk #3 · lines 18–45", "High match"],
  ["handlers/login.go", "Folder summary", "Medium match"],
  ["config/jwt.go", "Chunk #7 · lines 10–29", "Context"],
];

export function CapabilitiesBento() {
  const [selectedLayer, setSelectedLayer] = React.useState(0);
  const [surface, setSurface] = React.useState<
    "web" | "basic" | "hierarchical"
  >("web");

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
          Everything you need to read any codebase.
        </h2>
        <p className="text-[15.5px] leading-relaxed text-[#8E8E93]">
          Index repositories on demand and switch between Basic RAG for quick
          lookups and Hierarchical RAG for broader context.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-[28px] bg-[#141414] hairline p-6 sm:p-7 flex flex-col justify-between">
          <div className="mb-6">
            <h3 className="text-[21px] font-semibold text-white mb-2">
              Basic &amp; Hierarchical RAG modes
            </h3>
            <p className="text-[14px] text-[#8E8E93] leading-relaxed">
              Use Basic RAG for quick snippet lookups, or Hierarchical RAG for
              layered folder and architecture questions.
            </p>
          </div>
          <div className="rounded-2xl bg-[#1A1A1A] hairline-subtle p-4">
            <div className="text-[12.5px] font-medium text-white mb-2">
              Hierarchical RAG
            </div>
            <p className="text-[13px] text-[#D4D4D8] leading-relaxed">
              Built repo summary, folder overviews, and searchable code chunks
              for fast context retrieval.
            </p>
          </div>
        </div>

        <div className="rounded-[28px] bg-[#141414] hairline p-6 sm:p-7 flex flex-col justify-between">
          <div className="mb-6">
            <h3 className="text-[21px] font-semibold text-white mb-2">
              Every repo gets its own RAG index
            </h3>
            <p className="text-[14px] text-[#8E8E93] leading-relaxed">
              Click a layer below to see how CodeAtlas retrieves relevant chunks
              and summaries instead of guessing.
            </p>
          </div>
          <div className="rounded-2xl bg-[#1A1A1A] hairline-subtle p-4">
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="text-[13px] font-medium text-white">
                  RAG Sandbox
                </div>
                <div className="text-[12px] text-[#8E8E93]">
                  Retrieving relevant context
                </div>
              </div>
            </div>
            <div className="rounded-xl bg-[#121212] hairline overflow-hidden">
              <div className="px-3.5 py-2 border-b border-white/[0.06] text-center text-[11px] font-mono text-[#8E8E93]">
                payment-api
              </div>
              <div className="divide-y divide-white/[0.06]">
                {RAG_LAYERS.map((layer, idx) => (
                  <button
                    key={layer}
                    type="button"
                    onClick={() => setSelectedLayer(idx)}
                    className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 text-left text-[12.5px] font-mono text-white ${idx === selectedLayer ? "bg-white/[0.05]" : "hover:bg-white/[0.02]"}`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${idx === selectedLayer ? "bg-[#52D1B8]" : "bg-[#EF4444]"}`}
                    />
                    {layer}
                  </button>
                ))}
              </div>
              <div className="px-3.5 py-2 bg-[#161616] border-t border-white/[0.06] text-[11px] font-mono text-[#60A5FA]">
                Matched store/redis_lock.go · Relevant chunk
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-[28px] bg-[#141414] hairline p-6 sm:p-7 flex flex-col justify-between">
          <div className="mb-6">
            <h3 className="text-[21px] font-semibold text-white mb-2">
              Inspect retrieved source chunks
            </h3>
            <p className="text-[14px] text-[#8E8E93] leading-relaxed">
              See exactly which files and context chunks were pulled into your
              answer before making an edit.
            </p>
          </div>
          <div className="rounded-2xl bg-[#1A1A1A] hairline-subtle p-4 space-y-2">
            <div className="text-[11.5px] font-mono text-[#8E8E93] mb-2">
              Retrieved context · &apos;how is auth checked?&apos;
            </div>
            {CONTEXT_ROWS.map(([file, chunk, match], idx) => (
              <div
                key={file}
                className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-white/[0.05] bg-[#141414]"
              >
                <div className="min-w-0">
                  <div className="text-[12.5px] font-mono text-white truncate">
                    {file}
                  </div>
                  <div className="text-[11.5px] font-mono text-[#60A5FA] truncate">
                    {chunk}
                  </div>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-md text-[11px] shrink-0 ${idx === 0 ? "bg-[#262626] text-white" : "bg-[#262626] text-[#A1A1AA]"}`}
                >
                  {match}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[28px] bg-[#141414] hairline p-6 sm:p-7 flex flex-col justify-between">
          <div className="mb-6">
            <h3 className="text-[21px] font-semibold text-white mb-2">
              Simple, focused web workspace
            </h3>
            <p className="text-[14px] text-[#8E8E93] leading-relaxed">
              Filter public and private GitHub repos, check indexing status, and
              chat cleanly in one browser interface.
            </p>
          </div>
          <div className="rounded-2xl bg-[#1A1A1A] hairline-subtle p-4">
            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#121212] hairline mb-4">
              {(["web", "basic", "hierarchical"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setSurface(tab)}
                  className={`px-3.5 py-1 rounded-full text-[12px] font-medium ${surface === tab ? "bg-white text-[#0A0A0A]" : "text-[#8E8E93] hover:text-white"}`}
                >
                  {tab === "web"
                    ? "Web Chat"
                    : tab === "basic"
                      ? "Basic RAG"
                      : "Hierarchical RAG"}
                </button>
              ))}
            </div>
            <div className="rounded-xl bg-[#121212] hairline p-3.5 text-[12.5px] text-[#8E8E93]">
              {surface === "web" &&
                "Chat with a selected repository in your browser."}
              {surface === "basic" &&
                "Retrieve the most relevant code chunks quickly."}
              {surface === "hierarchical" &&
                "Use summaries and chunks for layered repository context."}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 rounded-[28px] bg-[#141414] hairline p-6 sm:p-7">
          <h3 className="text-[21px] font-semibold text-white mb-2">
            Focused repo-scoped chat
          </h3>
          <p className="text-[14px] text-[#8E8E93] leading-relaxed">
            Select an indexed repository, stream grounded responses with code
            and diagram support, and stay scoped to that repo.
          </p>
        </div>
      </div>
    </section>
  );
}
