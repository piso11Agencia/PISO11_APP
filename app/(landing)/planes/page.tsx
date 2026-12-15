import type { Metadata } from "next";
import { PlansGridSection } from "@/components/landing/sections/PlansGridSection";
import { PlansRoiSection } from "@/components/landing/sections/PlansRoiSection";
import { PlansSeparateServicesSection } from "@/components/landing/sections/PlansSeparateServicesSection";
import { SubpageCloseCta } from "@/components/landing/sections/SubpageCloseCta";
import { SubpageHero } from "@/components/landing/sections/SubpageHero";
import { PLANES_HERO } from "@/constants/landing-pages";

export const metadata: Metadata = {
  title: "Planes y precios de marketing digital | PISO 11",
  description:
    "Planes de Publicidad, Marketing integral y Marca + Web desde $180.000, $350.000 y $400.000. Servicios por separado a consultar.",
};

export default function PlanesPage() {
  return (
    <>
      <SubpageHero {...PLANES_HERO} />
      <div className="x-diag" />
      <PlansRoiSection />
      <PlansGridSection />
      <PlansSeparateServicesSection />
      <SubpageCloseCta whatsappTopic="un plan" />
    </>
  );
}
