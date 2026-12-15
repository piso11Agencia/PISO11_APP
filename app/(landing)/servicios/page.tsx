import type { Metadata } from "next";
import { ServicesCatalogSection } from "@/components/landing/sections/ServicesCatalogSection";
import { SubpageCloseCta } from "@/components/landing/sections/SubpageCloseCta";
import { SubpageHero } from "@/components/landing/sections/SubpageHero";
import { SERVICIOS_HERO } from "@/constants/landing-pages";

export const metadata: Metadata = {
  title: "Servicios de marketing digital en Tucumán | PISO 11",
  description:
    "Publicidad en Meta y Google, redes, branding, diseño web, bots de WhatsApp con IA, CRM Kommo, Oxso, SEO y consultoría.",
};

export default function ServiciosPage() {
  return (
    <>
      <SubpageHero {...SERVICIOS_HERO} />
      <ServicesCatalogSection />
      <SubpageCloseCta />
    </>
  );
}
