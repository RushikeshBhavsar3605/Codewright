"use client";

import { Streamdown } from "streamdown";
import { code } from "@streamdown/code";
import { mermaid } from "@streamdown/mermaid";
import { createMathPlugin } from "@streamdown/math";

const math = createMathPlugin({ singleDollarTextMath: true });
const plugins = { code, mermaid, math };

interface MarkdownRendererProps {
  content: string;
  isStreaming?: boolean;
}

export function MarkdownRenderer({
  content,
  isStreaming = false,
}: MarkdownRendererProps) {
  return (
    <div className="codewright-prose text-[14px] leading-[1.68] text-[#27272A] dark:text-[#E5E5EA] space-y-3 overflow-x-hidden">
      <Streamdown
        plugins={plugins}
        mode={isStreaming ? "streaming" : "static"}
        isAnimating={isStreaming}
        codeBlockMaxHeight={520}
        controls={{ code: { copy: true, download: false } }}
      >
        {content}
      </Streamdown>
    </div>
  );
}
