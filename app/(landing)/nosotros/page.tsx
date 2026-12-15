import type { Metadata } from "next";
import { AboutStorySection } from "@/components/landing/sections/AboutStorySection";
import { AboutWorkMethodSection } from "@/components/landing/sections/AboutWorkMethodSection";
import { SubpageCloseCta } from "@/components/landing/sections/SubpageCloseCta";
import { SubpageHero } from "@/components/landing/sections/SubpageHero";
import { NOSOTROS_HERO } from "@/constants/landing-pages";

export const metadata: Metadata = {
  title: "Nosotros | PISO 11 Agencia de marketing en Tucumán",
  description:
    "Conocé a PISO 11, agencia de marketing digital de San Miguel de Tucumán. Partners de Meta, Google, Kommo y Oxso.",
};

export default function NosotrosPage() {
  return (
    <>
      <SubpageHero {...NOSOTROS_HERO} />
      <AboutStorySection />
      <AboutWorkMethodSection />
      <SubpageCloseCta />
    </>
  );
}
