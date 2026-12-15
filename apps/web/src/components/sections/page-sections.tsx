import type { ComponentType } from "react";
import type { PageView, ResolvedSection } from "@salora/cms/queries";
import type { SectionType } from "@salora/cms/sections";
import { CalculatorSection } from "./calculator-section";
import { CompareSection } from "./compare-section";
import { CtaSection } from "./cta-section";
import { FaqSection } from "./faq-section";
import { FeaturesSection } from "./features-section";
import { HeroSection } from "./hero-section";
import { HighlightsSection } from "./highlights-section";
import { HypedSection } from "./hyped-section";
import { KitchenSection } from "./kitchen-section";
import { MediaSection } from "./media-section";
import { MenuSection } from "./menu-section";
import { OptionsSection } from "./options-section";
import { PlansSection } from "./plans-section";
import { StepsSection } from "./steps-section";
import { StorySection } from "./story-section";
import { TestimonialsSection } from "./testimonials-section";
import type { SectionProps } from "./types";

/**
 * One renderer per section type in the CMS registry (packages/cms/src/sections.ts).
 * TypeScript fails the build if a section type has no renderer.
 */
const RENDERERS: { [K in SectionType]: ComponentType<SectionProps<K>> } = {
  hero: HeroSection,
  steps: StepsSection,
  options: OptionsSection,
  menu: MenuSection,
  features: FeaturesSection,
  kitchen: KitchenSection,
  highlights: HighlightsSection,
  hyped: HypedSection,
  story: StorySection,
  compare: CompareSection,
  testimonials: TestimonialsSection,
  faq: FaqSection,
  calculator: CalculatorSection,
  plans: PlansSection,
  cta: CtaSection,
  media: MediaSection,
};

const NO_RISE = new Set<SectionType>(["hero", "calculator", "plans"]);

export function PageSections({ page }: { page: PageView }) {
  return page.sections.map((section, index) => (
    <SectionRenderer key={section.id} section={section} media={page.media} isFirst={index === 0} />
  ));
}

function SectionRenderer({ section, media, isFirst }: { section: ResolvedSection; media: PageView["media"]; isFirst: boolean }) {
  const Renderer = RENDERERS[section.type] as ComponentType<SectionProps<typeof section.type>>;
  const rendered = <Renderer data={section.data} media={media} isFirst={isFirst} />;
  // Text rises in as it scrolls into view (scroll-motion.css). Not on the hero (own motion) or the
  // interactive sections (calculator, plan picker), whose content appears when you use them.
  return NO_RISE.has(section.type) ? rendered : <div className="salora-rise-scope contents">{rendered}</div>;
}
