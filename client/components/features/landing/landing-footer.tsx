"use client";

import Link from "next/link";
import { SignatureRule } from "@/components/brand/signature-rule";
import { FOOTER_COLUMNS } from "@/lib/constants/landing";
import { useLandingModals } from "@/components/features/landing/landing-modals";
import { useEffect, useState } from "react";

export function LandingFooter() {
  const { openOAuth, openDemo } = useLandingModals();
  const [currentYear, setCurrentYear] = useState(2026);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="w-full max-w-[1160px] mx-auto px-6 sm:px-8 pt-16 pb-20">
      <SignatureRule className="mb-14" />

      {/* Final CTA Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 pb-20">
        <div className="max-w-xl">
          <h2 className="text-[36px] sm:text-[48px] font-semibold leading-[1.06] tracking-editorial text-white mb-4">
            Get started on your
            <br />
            own, or with your team.
          </h2>
          <p className="text-[15px] leading-relaxed text-[#8E8E93]">
            Connect a GitHub repository and index it in seconds. Or talk to us
            to configure GitHub Enterprise, SSO, and private VPC indexing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={openOAuth}
            className="h-11 px-6 rounded-full bg-white text-[#0A0A0A] text-[14px] font-medium hover:bg-white/90 transition-colors cursor-pointer"
          >
            Connect GitHub
          </button>
          <button
            type="button"
            onClick={openDemo}
            className="h-11 px-6 rounded-full bg-transparent border border-white/15 text-white text-[14px] font-medium hover:bg-white/[0.04] hover:border-white/25 transition-colors cursor-pointer"
          >
            Talk to our team
          </button>
        </div>
      </div>

      <SignatureRule className="mb-14" />

      {/* 5-Column Footer Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Brand Column */}
        <div className="lg:col-span-4 lg:pr-8 lg:border-r lg:border-white/[0.08] flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <span className="w-5 h-5 rounded-full border-2 border-white flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-white" />
              </span>
              <span className="text-[14px] font-bold tracking-[0.06em] uppercase text-white">
                CODEATLAS
              </span>
            </div>

            <p className="text-[13px] leading-relaxed text-[#8E8E93] mb-5">
              Index, trace, and reason across your repositories — in one place.
              Commit-pinned citations for every answer.
            </p>

            <p className="text-[12.5px] text-[#636366] mb-6">
              CodeAtlas runs on{" "}
              <span className="text-white font-medium">Web</span>,{" "}
              <span className="text-white font-medium">GitHub App</span>, and{" "}
              <span className="text-white font-medium">MCP</span>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/login"
              className="h-9 px-4 rounded-full bg-white text-[#0A0A0A] text-[13px] font-medium inline-flex items-center justify-center hover:bg-white/90 transition-colors"
            >
              Sign in
            </Link>
            <button
              type="button"
              onClick={openOAuth}
              className="h-9 px-4 rounded-full border border-white/15 text-white text-[13px] font-medium hover:bg-white/[0.04] transition-colors cursor-pointer"
            >
              Connect GitHub
            </button>
          </div>
        </div>

        {/* 5 Link Columns */}
        <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-8">
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.heading}>
              <h3 className="text-[12.5px] font-semibold text-white mb-4">
                {col.heading}
              </h3>
              <ul className="space-y-2.5">
                {col.links.map((label) => (
                  <li key={label}>
                    <Link
                      href="/login"
                      className="text-[12.5px] text-[#8E8E93] hover:text-white transition-colors"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Legal Line */}
      <div className="mt-14 pt-6 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] text-[#636366]">
        <span>© {currentYear} CodeAtlas Inc. All rights reserved.</span>
        <div className="flex items-center gap-5">
          <Link href="/terms" className="hover:text-white transition-colors">
            Terms
          </Link>
          <Link href="/privacy" className="hover:text-white transition-colors">
            Privacy
          </Link>
          <Link href="/security" className="hover:text-white transition-colors">
            Security
          </Link>
        </div>
      </div>
    </footer>
  );
}
