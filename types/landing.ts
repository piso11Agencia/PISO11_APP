export interface LandingNavLink {
  href: string;
  label: string;
}

export interface BrandLogo {
  src: string;
  height: number;
  alt: string;
}

export interface PainPointCard {
  href: string;
  title: string;
  description: string;
  ctaLabel: string;
}

export type ServiceIconKey =
  | "bars"
  | "camera"
  | "triangle"
  | "monitor"
  | "pie";

export interface ServiceCardItem {
  id: string;
  icon: ServiceIconKey;
  title: string;
  description: string;
  href: string;
  whatsappTopic: string;
}

export type AudienceIconKey = "cart" | "team" | "rocket" | "person";

export interface AudienceCardItem {
  id: string;
  icon: AudienceIconKey;
  title: string;
  description: string;
}

export interface ChatMessageItem {
  id: string;
  variant: "sys" | "out" | "in";
  text: string;
}

export interface BotFlowStep {
  number: string;
  title: string;
  description: string;
}

export type ProcessIconKey = "clipboard" | "search" | "map";

export interface ProcessStepItem {
  number: string;
  icon: ProcessIconKey;
  title: string;
  description: string;
  tag: string;
}

export interface PricingPlanItem {
  id: string;
  title: string;
  badge?: string;
  highlighted?: boolean;
  features: string[];
  pricePrefix: string;
  priceAmount: string;
  priceSuffix?: string;
  whatsappTopic: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface CaseResultItem {
  value: string;
  label: string;
  small?: boolean;
}

export interface CaseItem {
  id: string;
  name: string;
  logo: string;
  sector: string;
  featured?: boolean;
  cardMetric?: string;
  cardMetricSmall?: boolean;
  cardMetricLabel?: string;
  cardServices?: string;
  summary: string;
  services: string[];
  results?: CaseResultItem[];
  resultsNote?: string;
  instagram?: string;
  website?: string;
}

export interface GoogleReviewItem {
  name: string;
  avatar?: string;
  initial?: string;
  bg?: string;
  quote: string;
}

export interface LeadFormErrors {
  nombre?: boolean;
  tel?: boolean;
  servicio?: boolean;
}

export type LeadSentState = "idle" | "ok" | "fallback";

export interface LeadContactPayload {
  nombre: string;
  empresa: string;
  whatsapp: string;
  servicio: string;
  origen: string;
  web: string;
}

export interface SubpageHeroProps {
  crumbLabel: string;
  titlePrefix: string;
  titleHighlight: string;
  titleSuffix?: string;
  lead: string;
  showCtas?: boolean;
  whatsappTopic?: string;
}

export interface SubpageCloseCtaProps {
  whatsappTopic?: string;
}

export interface SubpageCardLink {
  href: string;
  title: string;
  description: string;
  ctaLabel: string;
  external?: boolean;
}

export interface SubpageServiceGroup {
  id: string;
  title: string;
  subtitle: string;
  alt?: boolean;
  cards: SubpageCardLink[];
}

export interface SubpageStepItem {
  title: string;
  description: string;
}

export interface CaseStatItem {
  value: string;
  label: string;
  note: string;
}

export interface CaseFlowColumn {
  heading: string;
  body: string;
}

export interface CaseDeepDiveItem {
  title: string;
  href: string;
  columns: CaseFlowColumn[];
}

export interface SimpleCaseCard {
  title: string;
  description: string;
}

export interface PlanRoiStep {
  label: string;
  highlightValue: string;
  highlightColor: string;
  description: string;
}

export interface SubpagePlanItem {
  id: string;
  title: string;
  badge?: string;
  highlighted?: boolean;
  features: string[];
  pricePrefix: string;
  priceAmount: string;
  priceSuffix?: string;
  whatsappTopic: string;
  ctaLabel: string;
}
