import type { MediaMap } from "@salora/cms/media";
import type { SectionDataMap, SectionType } from "@salora/cms/sections";

/** Props every section component receives from the page renderer. */
export interface SectionProps<T extends SectionType> {
  data: SectionDataMap[T];
  media: MediaMap;
  /** True for the first section on the page (load its image eagerly). */
  isFirst: boolean;
}
