import Link from "next/link";
import Image from "next/image";
import logo from "@/app/logo.svg";
import { SignatureRule } from "@/components/brand/signature-rule";

export function AuthHeader() {
  return (
    <header className="w-full max-w-[1160px] mx-auto px-6 sm:px-8 pt-6 pb-2">
      <div className="flex items-center justify-between gap-4 pb-5">
        <Link
          href="/"
          className="flex items-center gap-3 group focus:outline-none"
        >
          <Image
            src={logo}
            alt=""
            width={24}
            height={24}
            className="shrink-0"
          />
          <span className="text-[13px] font-bold tracking-[0.06em] uppercase text-white">
            CODEWRIGHT
          </span>
          <span className="h-3.5 w-[1px] bg-white/15" aria-hidden="true" />
          <span className="text-[13px] text-[#8E8E93] group-hover:text-white/80 transition-colors hidden sm:inline">
            Your codebase assistant
          </span>
        </Link>

        <div className="flex items-center gap-4 sm:gap-5">
          <Link
            href="/"
            className="text-[13px] text-[#8E8E93] hover:text-white transition-colors"
          >
            Back to home
          </Link>
        </div>
      </div>

      <SignatureRule />
    </header>
  );
}
