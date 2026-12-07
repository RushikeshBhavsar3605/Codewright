import type { Metadata } from "next";
import { AuthPanel } from "@/components/features/auth/auth-panel";
import { BotPreviewShowcase } from "@/components/features/auth/bot-preview-showcase";

export const metadata: Metadata = {
  title: "Sign in — CodeAtlas",
  description:
    "Sign in to CodeAtlas. Connect your GitHub repositories, index your codebase in seconds, and chat with verifiable line-level citations.",
};

export default function LoginPage() {
  return (
    <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
      <AuthPanel />
      <BotPreviewShowcase />
    </div>
  );
}
