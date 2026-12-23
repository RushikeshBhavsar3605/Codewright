"use client";

import { env } from "@/lib/env";
import * as React from "react";

export function AuthActionStack() {
  const [isRedirecting, setIsRedirecting] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const handleGithubOAuth = () => {
    setErrorMessage(null);
    setIsRedirecting(true);

    window.location.href = `${env.apiBaseUrl}${env.githubOAuthPath}`;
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
    </>
  );
}
