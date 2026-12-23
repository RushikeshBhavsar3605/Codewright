import { cn } from "@/lib/utils";

interface CodewrightLogoProps {
  subtitle?: string;
  className?: string;
}

export function CodewrightLogo({ subtitle, className }: CodewrightLogoProps) {
  return (
    <div className={cn("inline-flex items-center gap-3", className)}>
      <div className="inline-flex items-center gap-2">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="text-ink"
        >
          <rect
            x="2.5"
            y="2.5"
            width="19"
            height="19"
            rx="5.5"
            stroke="currentColor"
            strokeWidth="2"
          />
          <circle cx="9.25" cy="12" r="1.75" fill="currentColor" />
          <circle cx="14.75" cy="12" r="1.75" fill="currentColor" />
        </svg>
        <span className="text-[13px] font-semibold tracking-[0.09em] text-ink uppercase">
          Codewright
        </span>
      </div>

      {subtitle && (
        <>
          <span className="h-3.5 w-px bg-hairline-strong" aria-hidden="true" />
          <span className="text-[13px] text-ink-muted">{subtitle}</span>
        </>
      )}
    </div>
  );
}
