"use client";

import { getGithubLoginUrl } from "@/lib/api";
import { env } from "@/lib/env";
import * as React from "react";

export function AuthActionStack() {
  const [isRedirecting, setIsRedirecting] = React.useState(false);
  const [showGheForm, setShowGheForm] = React.useState(false);
  const [gheDomain, setGheDomain] = React.useState("");
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);

  const gheInputRef = React.useRef<HTMLInputElement>(null);
  const toastTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  React.useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const triggerToast = (message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  const handleGithubOAuth = () => {
    setErrorMessage(null);
    setIsRedirecting(true);

    window.location.href = `${env.apiBaseUrl}${env.githubOAuthPath}`;
  };

  const handleToggleGhe = () => {
    setShowGheForm((prev) => {
      const next = !prev;
      if (next) {
        setTimeout(() => gheInputRef.current?.focus(), 40);
      } else {
        setErrorMessage(null);
      }
      return next;
    });
  };

  const handleGheSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = gheDomain.trim();
    if (!trimmed || !trimmed.includes(".")) {
      setErrorMessage(
        "Please enter a valid GitHub Enterprise hostname (e.g., company.ghe.com).",
      );
      return;
    }

    setErrorMessage(null);
    // Future Spring Boot integration:
    // window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/oauth2/authorization/github-enterprise?host=${encodeURIComponent(trimmed)}`;
    triggerToast(`Connecting to GitHub Enterprise at ${trimmed}...`);
  };

  const handleToggleDemoError = () => {
    setErrorMessage((prev) =>
      prev ? null : "GitHub OAuth state expired. Please try signing in again.",
    );
  };

  return (
    <>
      <div className="space-y-3 mb-5">
        {/* Primary White Pill CTA: Continue with GitHub */}
        <button
          type="button"
          disabled={isRedirecting}
          onClick={handleGithubOAuth}
          className="w-full h-12 px-6 rounded-full bg-white text-[#0A0A0A] font-medium text-[14.5px] flex items-center justify-center gap-2.5 hover:bg-white/90 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-90 disabled:cursor-wait"
        >
          {isRedirecting ? (
            <span className="oauth-spinner" aria-hidden="true" />
          ) : (
            <svg
              className="w-[18px] h-[18px] shrink-0"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
            </svg>
          )}
          <span>
            {isRedirecting
              ? "Redirecting to GitHub..."
              : "Continue with GitHub"}
          </span>
        </button>

        {/* Secondary Dark Bordered Pill CTA: GitHub Enterprise */}
        <button
          type="button"
          onClick={handleToggleGhe}
          aria-expanded={showGheForm}
          className="w-full h-12 px-6 rounded-full bg-transparent border border-white/15 text-white font-medium text-[14.5px] flex items-center justify-center gap-2 hover:bg-white/[0.04] hover:border-white/25 active:scale-[0.99] transition-all cursor-pointer"
        >
          <span>Sign in with GitHub Enterprise</span>
        </button>

        {/* Expandable GitHub Enterprise Domain Form */}
        {showGheForm && (
          <form
            onSubmit={handleGheSubmit}
            className="pt-1 space-y-2.5 animate-swap"
            noValidate
          >
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  ref={gheInputRef}
                  type="text"
                  value={gheDomain}
                  onChange={(e) => setGheDomain(e.target.value)}
                  placeholder="company.ghe.com"
                  autoComplete="off"
                  className="w-full h-11 px-4 rounded-full bg-[#141414] border border-white/12 text-[13.5px] font-mono text-white placeholder-[#636366] focus:outline-none focus:border-white/35 transition-colors"
                />
              </div>
              <button
                type="submit"
                className="h-11 px-5 rounded-full bg-white text-[#0A0A0A] text-[13.5px] font-medium hover:bg-white/90 transition-colors shrink-0 cursor-pointer"
              >
                Continue
              </button>
            </div>
          </form>
        )}

        {/* Inline Error Alert */}
        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#1F1212] border border-red-500/25 text-[12.5px] text-red-300 animate-swap"
          >
            <svg
              className="w-4 h-4 text-red-400 shrink-0 mt-0.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>{errorMessage}</span>
          </div>
        )}
      </div>

      {/* Unobtrusive UI preview toggle (remove before production launch) */}
      <div className="flex items-center justify-end mb-5">
        <button
          type="button"
          onClick={handleToggleDemoError}
          className="text-[11px] font-mono text-[#636366] hover:text-[#8E8E93] transition-colors cursor-pointer"
        >
          Preview error state
        </button>
      </div>

      {/* Floating Status Toast */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 pointer-events-none transition-all duration-200 ${
          toastMessage ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
        }`}
      >
        <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[#202020] border border-white/15 shadow-[0_12px_32px_rgba(0,0,0,0.7)] text-[13px] text-white">
          <span className="w-2 h-2 rounded-full bg-[#52D1B8] shrink-0" />
          <span>{toastMessage ?? ""}</span>
        </div>
      </div>
    </>
  );
}
