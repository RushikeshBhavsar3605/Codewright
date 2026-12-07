import Link from "next/link";
import { BotMascot } from "@/components/brand/bot-mascot";
import { AuthActionStack } from "@/components/features/auth/auth-action-stack";
import { AuthPermissionsCard } from "@/components/features/auth/auth-permissions-card";

const HERO_MASCOTS = ["index", "citation", "graph"] as const;

export function AuthPanel() {
  return (
    <section className="lg:col-span-5 flex flex-col justify-center max-w-[440px] w-full mx-auto lg:mx-0">
      {/* Compact row of 3 mini geometric bot avatars */}
      <div className="flex items-center -space-x-1.5 mb-7" aria-hidden="true">
        {HERO_MASCOTS.map((botId) => (
          <div
            key={botId}
            className="bot-mascot w-9 h-9 rounded-full ring-2 ring-[#0A0A0A] flex items-center justify-center"
          >
            <BotMascot botId={botId} className="w-9 h-9" />
          </div>
        ))}
      </div>

      {/* Display Headline */}
      <h1 className="text-[36px] sm:text-[42px] font-semibold leading-[1.08] tracking-editorial text-white mb-4">
        Sign in to CodeAtlas.
      </h1>

      {/* Signature Two-Tone Editorial Subtitle */}
      <p className="text-[15.5px] leading-[1.58] text-[#8E8E93] mb-8">
        <span className="text-white font-medium">
          Connect your GitHub repositories,
        </span>{" "}
        index your codebase in seconds, and chat with verifiable line-level
        citations.
      </p>

      {/* Interactive OAuth & GHE Actions */}
      <AuthActionStack />

      {/* Transparent Permissions Checklist */}
      <AuthPermissionsCard />

      {/* Quiet Legal Footer */}
      <p className="text-[12px] text-[#636366] leading-relaxed">
        By continuing, you agree to CodeAtlas{" "}
        <Link
          href="/terms"
          className="text-[#8E8E93] hover:text-white underline underline-offset-2 transition-colors"
        >
          Terms
        </Link>{" "}
        and{" "}
        <Link
          href="/privacy"
          className="text-[#8E8E93] hover:text-white underline underline-offset-2 transition-colors"
        >
          Privacy Policy
        </Link>
        .
      </p>
    </section>
  );
}
