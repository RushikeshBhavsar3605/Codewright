"use client";

import * as React from "react";
import Link from "next/link";
import { GITHUB_PERMISSIONS } from "@/lib/constants/auth-preview";

interface LandingModalContextValue {
  openOAuth: () => void;
  openDemo: () => void;
  showToast: (message: string) => void;
}

const LandingModalContext =
  React.createContext<LandingModalContextValue | null>(null);

export function useLandingModals() {
  const ctx = React.useContext(LandingModalContext);
  if (!ctx) {
    throw new Error(
      "useLandingModals must be used inside LandingModalProvider",
    );
  }
  return ctx;
}

export function LandingModalProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [activeModal, setActiveModal] = React.useState<"oauth" | "demo" | null>(
    null,
  );
  const [demoEmail, setDemoEmail] = React.useState("");
  const [demoOrg, setDemoOrg] = React.useState("");
  const [demoSubmitted, setDemoSubmitted] = React.useState(false);
  const [toast, setToast] = React.useState<string | null>(null);
  const toastTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveModal(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = React.useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2800);
  }, []);

  const openOAuth = React.useCallback(() => setActiveModal("oauth"), []);
  const openDemo = React.useCallback(() => {
    setDemoSubmitted(false);
    setActiveModal("demo");
  }, []);

  const handleDemoSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!demoEmail.trim() || !demoEmail.includes("@")) {
      showToast("Please enter a valid work email.");
      return;
    }
    setDemoSubmitted(true);
    setTimeout(() => {
      setActiveModal(null);
      setDemoEmail("");
      setDemoOrg("");
      showToast("Demo request received. We'll reach out shortly.");
    }, 900);
  };

  return (
    <LandingModalContext.Provider value={{ openOAuth, openDemo, showToast }}>
      {children}

      {/* Modal Backdrop */}
      {activeModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setActiveModal(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-[440px] rounded-[24px] bg-[#141414] border border-white/12 p-6 shadow-[0_24px_64px_rgba(0,0,0,0.85)] animate-swap"
            onClick={(e) => e.stopPropagation()}
          >
            {activeModal === "oauth" ? (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[12px] font-bold tracking-[0.06em] uppercase text-white">
                    CODEATLAS · GITHUB OAUTH
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="text-[12px] text-[#8E8E93] hover:text-white cursor-pointer"
                  >
                    Close
                  </button>
                </div>

                <h3 className="text-[22px] font-semibold tracking-editorial text-white mb-2">
                  Connect your repositories
                </h3>
                <p className="text-[13.5px] text-[#8E8E93] leading-relaxed mb-5">
                  Authorize read-only access and choose exactly which
                  repositories to index. Revoke anytime from GitHub settings.
                </p>

                <div className="rounded-2xl bg-[#1A1A1A] hairline-subtle p-4 mb-5 space-y-2.5">
                  {GITHUB_PERMISSIONS.map((perm) => (
                    <div
                      key={perm.label}
                      className="flex items-center justify-between text-[12.5px]"
                    >
                      <span className="text-white/90">{perm.label}</span>
                      <span className="px-2 py-0.5 rounded bg-[#262626] font-mono text-[11px] text-[#8E8E93]">
                        {perm.badge}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col gap-2.5">
                  <Link
                    href="/login"
                    className="w-full h-11 rounded-full bg-white text-[#0A0A0A] text-[14px] font-medium flex items-center justify-center gap-2 hover:bg-white/90 transition-colors"
                  >
                    Continue to GitHub Sign In
                  </Link>
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="w-full h-10 rounded-full border border-white/12 text-[13px] text-[#8E8E93] hover:text-white hover:bg-white/[0.04] transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[12px] font-bold tracking-[0.06em] uppercase text-white">
                    BOOK A DEMO
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="text-[12px] text-[#8E8E93] hover:text-white cursor-pointer"
                  >
                    Close
                  </button>
                </div>

                <h3 className="text-[22px] font-semibold tracking-editorial text-white mb-2">
                  Talk to our engineering team
                </h3>
                <p className="text-[13.5px] text-[#8E8E93] leading-relaxed mb-5">
                  See cross-repo AST indexing, GitHub Enterprise SSO, and VPC
                  deployment live on your own architecture.
                </p>

                {demoSubmitted ? (
                  <div className="rounded-2xl bg-[#1A1A1A] hairline p-5 text-center text-[13.5px] text-[#52D1B8]">
                    Request confirmed — redirecting...
                  </div>
                ) : (
                  <form onSubmit={handleDemoSubmit} className="space-y-3">
                    <input
                      type="email"
                      value={demoEmail}
                      onChange={(e) => setDemoEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full h-11 px-4 rounded-full bg-[#1A1A1A] border border-white/12 text-[13.5px] text-white placeholder-[#636366] focus:outline-none focus:border-white/35"
                    />
                    <input
                      type="text"
                      value={demoOrg}
                      onChange={(e) => setDemoOrg(e.target.value)}
                      placeholder="GitHub org or team size (optional)"
                      className="w-full h-11 px-4 rounded-full bg-[#1A1A1A] border border-white/12 text-[13.5px] text-white placeholder-[#636366] focus:outline-none focus:border-white/35"
                    />
                    <button
                      type="submit"
                      className="w-full h-11 rounded-full bg-white text-[#0A0A0A] text-[14px] font-medium hover:bg-white/90 transition-colors cursor-pointer"
                    >
                      Request walkthrough
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Global Toast */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 pointer-events-none transition-all duration-200 ${
          toast ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
        }`}
      >
        <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[#202020] border border-white/15 shadow-[0_12px_32px_rgba(0,0,0,0.7)] text-[13px] text-white">
          <span className="w-2 h-2 rounded-full bg-[#52D1B8] shrink-0" />
          <span>{toast ?? ""}</span>
        </div>
      </div>
    </LandingModalContext.Provider>
  );
}
