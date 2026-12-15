import type { Metadata } from "next";
import { SellOnlinePlatformsSection } from "@/components/landing/sections/SellOnlinePlatformsSection";
import { SellOnlineStepsSection } from "@/components/landing/sections/SellOnlineStepsSection";
import { SubpageCloseCta } from "@/components/landing/sections/SubpageCloseCta";
import { SubpageHero } from "@/components/landing/sections/SubpageHero";
import { VENDER_ONLINE_HERO } from "@/constants/landing-pages";

export const metadata: Metadata = {
  title: "Vender online para locales y comercios | PISO 11 Tucumán",
  description:
    "Te ayudamos a elegir y conectar Oxso, Pedix, Fudo u otra plataforma de ventas con tu publicidad en Meta y Google. Agencia en Tucumán.",
};

export default function VenderOnlinePage() {
  return (
    <>
      <SubpageHero {...VENDER_ONLINE_HERO} />
      <div className="x-diag" />
      <SellOnlinePlatformsSection />
      <SellOnlineStepsSection />
      <SubpageCloseCta whatsappTopic="vender online" />
    </>
  );
}
