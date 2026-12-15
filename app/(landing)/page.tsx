import { CasesShowcase } from "@/components/landing/CasesShowcase";
import { AboutSection } from "@/components/landing/sections/AboutSection";
import { BrandsMarqueeSection } from "@/components/landing/sections/BrandsMarqueeSection";
import { ContactSection } from "@/components/landing/sections/ContactSection";
import { HeroSection } from "@/components/landing/sections/HeroSection";
import { PainPointsSection } from "@/components/landing/sections/PainPointsSection";
import { PricingPlansSection } from "@/components/landing/sections/PricingPlansSection";
import { ProcessStepsSection } from "@/components/landing/sections/ProcessStepsSection";
import { ReviewsAndFaqSection } from "@/components/landing/sections/ReviewsAndFaqSection";
import { ServicesSection } from "@/components/landing/sections/ServicesSection";
import { WhatsAppBotSection } from "@/components/landing/sections/WhatsAppBotSection";

export default function LandingHomePage() {
  return (
    <>
      <HeroSection />
      <BrandsMarqueeSection />
      <PainPointsSection />
      <AboutSection />
      <ServicesSection />
      <WhatsAppBotSection />
      <ProcessStepsSection />
      <CasesShowcase />
      <PricingPlansSection />
      <ReviewsAndFaqSection />
      <ContactSection />
    </>
  );
}
