import { SignatureRule } from "@/components/brand/signature-rule";
import { CASE_STUDIES } from "@/lib/constants/landing";

export function CaseStudies() {
  return (
    <section
      id="use-cases"
      className="w-full max-w-[1160px] mx-auto px-6 sm:px-8 py-20 sm:py-24"
    >
      <SignatureRule className="mb-10" />

      <div className="max-w-2xl mb-12">
        <div className="text-[12.5px] text-[#8E8E93] mb-3">Use cases</div>
        <h2 className="text-[36px] sm:text-[46px] font-semibold leading-[1.07] tracking-editorial text-white mb-4">
          Move faster across every codebase you read.
        </h2>
        <p className="text-[15.5px] leading-relaxed text-[#8E8E93]">
          Built for individual developers, students, and builders exploring
          unfamiliar repositories without endless grepping.
        </p>
      </div>

      <div className="space-y-6">
        {CASE_STUDIES.map((study) => (
          <article
            key={study.category}
            className="rounded-[28px] bg-[#141414] hairline p-6 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center"
          >
            {/* Left Narrative + Before/After Metrics */}
            <div className="lg:col-span-6">
              <div className="text-[13px] text-[#8E8E93] mb-5">
                {study.category}
              </div>

              <h3 className="text-[24px] sm:text-[28px] font-semibold tracking-editorial text-white leading-tight mb-3.5">
                {study.title}
              </h3>

              <p className="text-[14.5px] text-[#8E8E93] leading-relaxed mb-7">
                {study.description}
              </p>

              <div className="grid grid-cols-2 gap-6 pt-2">
                <div>
                  <div className="text-[11.5px] text-[#636366] mb-1.5">
                    Before
                  </div>
                  <p className="text-[13.5px] text-[#8E8E93] leading-snug">
                    {study.beforeText}
                  </p>
                </div>
                <div>
                  <div className="text-[11.5px] text-[#636366] mb-1.5">
                    After
                  </div>
                  <p className="text-[16px] sm:text-[18px] font-semibold tracking-tight text-white leading-snug">
                    {study.afterText}
                  </p>
                </div>
              </div>
            </div>

            {/* Right nested repository context card */}
            <div className="lg:col-span-6 relative pb-12 sm:pb-10">
              <div className="rounded-2xl bg-[#1A1A1A] hairline-subtle p-5">
                <div className="text-[11.5px] text-[#636366] mb-3.5">
                  {study.listHeader}
                </div>
                <div className="divide-y divide-white/[0.06]">
                  {study.rows.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <span className="text-[13px] text-white/90 truncate">
                        {row.label}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-md text-[11px] font-medium shrink-0 ${
                          row.highlight
                            ? "bg-white text-[#0A0A0A]"
                            : "bg-[#262626] text-[#A1A1AA]"
                        }`}
                      >
                        {row.badge}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Overlapping context callout */}
              <div className="absolute right-3 sm:right-5 bottom-0 max-w-[300px] sm:max-w-[320px] rounded-2xl bg-[#222222] border border-white/[0.12] px-4 py-3 shadow-[0_14px_34px_rgba(0,0,0,0.65)]">
                <div className="flex items-start gap-2.5">
                  <div className="min-w-0">
                    <div className="text-[12.5px] font-medium text-white leading-tight mb-1">
                      {study.calloutName}
                    </div>
                    <p className="text-[12px] text-[#8E8E93] leading-snug">
                      {study.calloutText}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
