"use client";

import { AuthPanel } from "@/components/features/auth/auth-panel";
import { RepositoryPreviewShowcase } from "@/components/features/auth/repository-preview-showcase";
import { useCurrentUser } from "@/hooks/use-auth";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

function getSafeRedirectPath(next: string | null): string {
  if (
    !next ||
    !next.startsWith("/") ||
    next.startsWith("//") ||
    next.includes("\\")
  ) {
    return "/dashboard";
  }

  return next;
}

export default function LoginClient() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const error = searchParams.get("error");
  const next = getSafeRedirectPath(searchParams.get("next"));

  const { data: user, isLoading } = useCurrentUser();

  useEffect(() => {
    if (!isLoading && user) {
      router.replace(next);
    }
  }, [user, isLoading, next, router]);

  if (isLoading || user) {
    return (
      <div
        className="w-full py-16 text-center text-sm text-muted-foreground"
        role="status"
      >
        Loading...
      </div>
    );
  }

  return (
    <div className="w-full">
      {error && (
        <div
          role="alert"
          className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500"
        >
          Sign-in failed. Please try again.
        </div>
      )}

      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
        <AuthPanel />
        <RepositoryPreviewShowcase />
      </div>
    </div>
  );
}
