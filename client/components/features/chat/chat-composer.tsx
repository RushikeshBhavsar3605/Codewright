"use client";

import * as React from "react";

interface ChatComposerProps {
  value: string;
  repoFullName: string;
  isStreaming: boolean;
  disabled?: boolean;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  onChange: (value: string) => void;
  onSend: () => void;
  onStop: () => void;
}

export function ChatComposer({
  value,
  repoFullName,
  isStreaming,
  disabled = false,
  textareaRef,
  onChange,
  onSend,
  onStop,
}: ChatComposerProps) {
  React.useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [value, textareaRef]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!isStreaming && !disabled && value.trim()) {
        onSend();
      }
    }
  };

  return (
    <footer className="shrink-0 w-full bg-gradient-to-t from-[#FAFAFA] via-[#FAFAFA] to-transparent dark:from-[#0A0A0A] dark:via-[#0A0A0A] dark:to-transparent">
      <div className="max-w-[1020px] w-full mx-auto px-6 pb-5 pt-2">
        <div className="rounded-[22px] bg-white dark:bg-[#141414] hairline focus-within:border-black/25 dark:focus-within:border-white/25 transition-colors shadow-[0_8px_28px_rgba(0,0,0,0.06)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.75)]">
          <div className="px-4 pt-3.5 pb-2">
            <textarea
              ref={textareaRef}
              rows={1}
              value={value}
              disabled={disabled}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`Ask about architecture, bugs, or symbols in ${repoFullName}...`}
              className="w-full bg-transparent text-[14px] text-[#111111] dark:text-white placeholder-[#8E8E93] dark:placeholder-[#636366] resize-none focus:outline-none leading-relaxed max-h-[160px] disabled:opacity-50"
            />
          </div>

          <div className="px-4 py-2.5 border-t border-black/[0.06] dark:border-white/[0.06] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0 text-[11.5px] font-mono text-[#8E8E93] dark:text-[#636366] truncate">
              <span className="w-1.5 h-1.5 rounded-full bg-[#3FA676] shrink-0" />
              <span className="truncate">
                Scoped to {repoFullName} · Enter to send
              </span>
            </div>

            <button
              type="button"
              disabled={!isStreaming && (disabled || !value.trim())}
              onClick={isStreaming ? onStop : onSend}
              className="h-8 px-4 rounded-full bg-[#111111] hover:bg-[#262626] text-white dark:bg-white dark:hover:bg-white/90 dark:text-[#0A0A0A] text-[12.5px] font-medium flex items-center gap-1.5 transition-all cursor-pointer active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
            >
              <span>{isStreaming ? "Stop" : "Send"}</span>
              <span aria-hidden="true">{isStreaming ? "■" : "↑"}</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
