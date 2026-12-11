import type { IndexStatus } from "@/lib/api";

export function VisibilityPill({ isPrivate }: { isPrivate: boolean }) {
  if (!isPrivate) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/[0.04] border border-white/10 text-[10.5px] text-[#A1A1AA] shrink-0">
        <svg
          className="w-2.5 h-2.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="2" y1="12" x2="22" y2="12" />
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
        Public
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#1E1E1E] border border-white/[0.12] text-[10.5px] text-[#8E8E93] shrink-0">
      <svg
        className="w-2.5 h-2.5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        aria-hidden="true"
      >
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
      Private
    </span>
  );
}

export function IndexStatusPill({ status }: { status: IndexStatus }) {
  if (status === "INDEXING") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#52D1B8]/10 border border-[#52D1B8]/30 text-[11px] font-medium text-[#52D1B8] shrink-0">
        <span className="w-1.5 h-1.5 rounded-full bg-[#52D1B8] animate-pulse" />
        Indexing
      </span>
    );
  }

  if (status === "READY") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#16221C] border border-[#3FA676]/25 text-[11px] font-medium text-[#75C49E] shrink-0">
        <span className="w-1.5 h-1.5 rounded-full bg-[#3FA676]" />
        Indexed
      </span>
    );
  }

  if (status === "FAILED") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#241414] border border-red-500/25 text-[11px] font-medium text-red-300 shrink-0">
        <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
        Failed
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#1A1A1A] border border-white/10 text-[11px] font-medium text-[#8E8E93] shrink-0">
      <span className="w-1.5 h-1.5 rounded-full border border-[#8E8E93]" />
      Not indexed
    </span>
  );
}
