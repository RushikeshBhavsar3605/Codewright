interface SignatureRuleProps {
  className?: string;
}

export function SignatureRule({ className = "" }: SignatureRuleProps) {
  return (
    <div
      aria-hidden="true"
      className={`relative h-px w-full bg-black/[0.08] dark:bg-white/[0.08] ${className}`}
    >
      <span className="absolute left-0 top-0 h-[2px] w-3.5 bg-[#111111] dark:bg-white" />
    </div>
  );
}
