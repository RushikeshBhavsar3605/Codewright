import type { ReactNode } from "react";
import { AuthHeader } from "@/components/features/auth/auth-header";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white selection:bg-white/20 selection:text-white flex flex-col">
      <AuthHeader />
      <main className="flex-1 w-full max-w-[1160px] mx-auto px-6 sm:px-8 py-10 lg:py-14 flex items-center">
        {children}
      </main>
    </div>
  );
}
