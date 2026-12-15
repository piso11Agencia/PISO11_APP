import type { Metadata } from "next";
import { CasesDeepDiveSection } from "@/components/landing/sections/CasesDeepDiveSection";
import { CasesMetricsSection } from "@/components/landing/sections/CasesMetricsSection";
import { CasesMoreSection } from "@/components/landing/sections/CasesMoreSection";
import { SubpageCloseCta } from "@/components/landing/sections/SubpageCloseCta";
import { SubpageHero } from "@/components/landing/sections/SubpageHero";
import { CASOS_HERO } from "@/constants/landing-pages";

export const metadata: Metadata = {
  title: "Casos de éxito en marketing digital | PISO 11 Tucumán",
  description:
    "Cómo ordenar tu cuenta, tu WhatsApp y tu Pixel mejora la facturación: casos de éxito y resultados de campañas en Meta Ads de PISO 11.",
};

export default function CasosDeExitoPage() {
  return (
    <>
      <SubpageHero {...CASOS_HERO} />
      <div className="x-diag" />
      <CasesMetricsSection />
      <CasesDeepDiveSection />
      <CasesMoreSection />
      <SubpageCloseCta whatsappTopic="casos de éxito" />
    </>
  );
}
