import type { Metadata } from "next";
import { AuthPanel } from "@/components/features/auth/auth-panel";
import { BotPreviewShowcase } from "@/components/features/auth/bot-preview-showcase";
import { useRouter, useSearchParams } from "next/navigation";
import { useCurrentUser } from "@/hooks/use-auth";
import { useEffect } from "react";

export const metadata: Metadata = {
  title: "Sign in — CodeAtlas",
  description:
    "Sign in to CodeAtlas. Connect your GitHub repositories, index your codebase in seconds, and chat with verifiable line-level citations.",
};

export default function LoginPage() {
  const params = useSearchParams();
  const router = useRouter();
  const error = params.get("error");
  const next = params.get("next") || "/dashboard";
  const { data: user, isLoading } = useCurrentUser();

  useEffect(() => {
    if (!isLoading && user) {
      router.replace(next.startsWith("/") ? next : "/dashboard");
    }
  }, [user, isLoading, next, router]);

  if (isLoading || user) {
    return <div>Loading</div>;
  }

  return (
    <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
      <AuthPanel />
      <BotPreviewShowcase />
    </div>
  );
}
