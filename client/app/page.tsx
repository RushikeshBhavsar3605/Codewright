import { LandingModalProvider } from "@/components/features/landing/landing-modals";
import { LandingHeader } from "@/components/features/landing/landing-header";
import { HeroWorkspace } from "@/components/features/landing/hero-workspace";
import { BotParadeStage } from "@/components/features/landing/bot-parade-stage";
import { CapabilitiesBento } from "@/components/features/landing/capabilities-bento";
import { CaseStudies } from "@/components/features/landing/case-studies";
import { SecuritySection } from "@/components/features/landing/security-section";
import { LandingFooter } from "@/components/features/landing/landing-footer";

export default function HomePage() {
  return (
    <LandingModalProvider>
      <div className="min-h-screen bg-[#0A0A0A] text-white selection:bg-white/20 selection:text-white">
        <LandingHeader />
        <main>
          <HeroWorkspace />
          <BotParadeStage />
          <CapabilitiesBento />
          <CaseStudies />
          <SecuritySection />
        </main>
        <LandingFooter />
      </div>
    </LandingModalProvider>
  );
}
