import type { Metadata } from "next";
import { Suspense } from "react";
import LoginClient from "./login-client";

export const metadata: Metadata = {
  title: "Sign in — CodeAtlas",
  description:
    "Sign in to CodeAtlas. Connect your GitHub repositories, index your codebase in seconds, and chat with verifiable line-level citations.",
};

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div
          className="w-full py-16 text-center text-sm text-muted-foreground"
          role="status"
        >
          Loading sign-in page...
        </div>
      }
    >
      <LoginClient />
    </Suspense>
  );
}
