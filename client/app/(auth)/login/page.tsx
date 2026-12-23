import type { Metadata } from "next";
import { Suspense } from "react";
import LoginClient from "./login-client";

export const metadata: Metadata = {
  title: "Sign in — CodeAtlas",
  description:
    "Connect your GitHub repositories, index them on demand with Basic or Hierarchical RAG, and ask grounded questions in your browser.",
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
