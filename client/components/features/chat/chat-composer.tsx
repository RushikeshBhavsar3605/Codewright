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
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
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
      <div className="max-w-[1020px] w-full mx-auto px-6 pb-4 pt-1">
        <div
          onClick={() => textareaRef.current?.focus()}
          className="flex items-end gap-2.5 rounded-[24px] bg-white dark:bg-[#141414] hairline focus-within:border-black/25 dark:focus-within:border-white/25 pl-4 pr-2 py-2 transition-colors shadow-[0_6px_20px_rgba(0,0,0,0.05)] dark:shadow-[0_10px_28px_rgba(0,0,0,0.65)] cursor-text"
        >
          <textarea
            ref={textareaRef}
            rows={1}
            value={value}
            disabled={disabled}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`Ask about ${repoFullName}...`}
            className="flex-1 bg-transparent py-1.5 text-[14px] leading-5 text-[#111111] dark:text-white placeholder-[#8E8E93] dark:placeholder-[#636366] resize-none focus:outline-none max-h-[140px] disabled:opacity-50"
          />

          <button
            type="button"
            disabled={!isStreaming && (disabled || !value.trim())}
            onClick={(e) => {
              e.stopPropagation();
              if (isStreaming) onStop();
              else onSend();
            }}
            title={isStreaming ? "Stop generating (Esc)" : "Send (Enter)"}
            aria-label={isStreaming ? "Stop generating" : "Send message"}
            className="h-9 w-9 rounded-full bg-[#111111] hover:bg-[#262626] text-white dark:bg-white dark:hover:bg-white/90 dark:text-[#0A0A0A] flex items-center justify-center transition-all cursor-pointer active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed shrink-0"
          >
            {isStreaming ? (
              <svg
                className="w-3.5 h-3.5"
                viewBox="0 0 12 12"
                fill="currentColor"
                aria-hidden="true"
              >
                <rect x="2" y="2" width="8" height="8" rx="1.5" />
              </svg>
            ) : (
              <svg
                className="w-[18px] h-[18px]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="12" y1="19" x2="12" y2="5" />
                <polyline points="5 12 12 5 19 12" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </footer>
  );
}
