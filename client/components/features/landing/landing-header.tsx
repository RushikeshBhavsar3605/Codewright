"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import logo from "@/app/logo.svg";
import { useLandingModals } from "@/components/features/landing/landing-modals";

const NAV_ITEMS = [
  { id: "pipeline", label: "How it works" },
  { id: "capabilities", label: "Capabilities" },
  { id: "use-cases", label: "Use cases" },
  { id: "security", label: "Security" },
] as const;

export function LandingHeader() {
  const { openOAuth } = useLandingModals();
  const [scrolled, setScrolled] = React.useState(false);
  const [activeSection, setActiveSection] = React.useState<string>("");
  const [mobileOpen, setMobileOpen] = React.useState(false);

  // Toggle frosted backdrop + hairline once user scrolls past top
  React.useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
      if (window.scrollY < 160) setActiveSection("");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lightweight scroll-spy for active nav item
  React.useEffect(() => {
    const sections = NAV_ITEMS.map((item) =>
      document.getElementById(item.id),
    ).filter(Boolean) as HTMLElement[];

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: 0 },
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors duration-200 ${
        scrolled || mobileOpen
          ? "bg-[#0A0A0A]/80 backdrop-blur-md border-b border-white/[0.08]"
          : "bg-[#0A0A0A]/0 border-b border-transparent"
      }`}
    >
      <div className="w-full max-w-[1020px] mx-auto px-6 h-14 flex items-center justify-between gap-4">
        {/* Left Brand */}
        <Link
          href="/"
          className="flex items-center gap-2.5 group focus:outline-none"
        >
          <Image
            src={logo}
            alt=""
            width={24}
            height={24}
            className="shrink-0"
          />
          <span className="text-[12.5px] font-bold tracking-[0.06em] uppercase text-white">
            CODEWRIGHT
          </span>
          <span
            className="h-3.5 w-[1px] bg-white/15 hidden sm:inline-block"
            aria-hidden="true"
          />
          <span className="text-[12.5px] text-[#8E8E93] group-hover:text-white/80 transition-colors hidden sm:inline">
            Your codebase assistant
          </span>
        </Link>

        {/* Center Horizontal Nav */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-1 rounded-full px-1.5 py-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`px-3 py-1 rounded-full text-[12.5px] transition-colors ${
                  isActive
                    ? "bg-white/[0.08] text-white font-medium"
                    : "text-[#8E8E93] hover:text-white"
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          <Link
            href="/login"
            className="text-[12.5px] text-[#8E8E93] hover:text-white transition-colors px-2 py-1"
          >
            Sign in
          </Link>
          <button
            type="button"
            onClick={openOAuth}
            className="h-8 px-3.5 rounded-full bg-white text-[#0A0A0A] text-[12.5px] font-medium hover:bg-white/90 active:scale-[0.98] transition-all cursor-pointer"
          >
            Connect GitHub
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="md:hidden w-8 h-8 rounded-full border border-white/12 text-[#8E8E93] hover:text-white flex items-center justify-center cursor-pointer"
          >
            {mobileOpen ? (
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            ) : (
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path d="M4 8h16M4 16h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Nav */}
      {mobileOpen && (
        <nav
          aria-label="Mobile"
          className="md:hidden border-t border-white/[0.06] bg-[#0A0A0A]/95 px-6 py-3 flex flex-col gap-1 animate-swap"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={() => setMobileOpen(false)}
              className={`px-3 py-2 rounded-xl text-[13px] transition-colors ${
                activeSection === item.id
                  ? "bg-white/[0.08] text-white font-medium"
                  : "text-[#8E8E93] hover:text-white"
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
