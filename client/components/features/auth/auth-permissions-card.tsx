import { LOGIN_GITHUB_PERMISSIONS } from "@/lib/constants/login-preview";

export function AuthPermissionsCard() {
  return (
    <div className="rounded-2xl bg-[#141414] hairline p-5 mb-6">
      <div className="text-[12px] font-medium text-[#8E8E93] mb-3.5">
        How Codewright uses GitHub
      </div>
      <ul className="space-y-3">
        {LOGIN_GITHUB_PERMISSIONS.map((item) => (
          <li
            key={item.label}
            className="flex items-center justify-between gap-3 text-[13px]"
          >
            <div className="flex items-center gap-2.5 text-white/90">
              <span className="w-4 h-4 rounded-full bg-[#22C55E] flex items-center justify-center shrink-0">
                <svg
                  className="w-2.5 h-2.5 text-[#0A0A0A]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={3.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </span>
              <span>{item.label}</span>
            </div>
            <span className="px-2 py-0.5 rounded-md bg-[#262626] text-[11px] font-mono text-[#8E8E93]">
              {item.badge}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
