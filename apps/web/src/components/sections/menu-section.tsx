import { SectionShell } from "@salora/ui/components/section-shell";
import { SectionHeader } from "@salora/ui/components/section-header";
import { loadMenuWeek, loadOptions } from "@/lib/content";
import { MenuCarousel } from "./menu-carousel";
import { MenuWeek } from "./menu-week";
import type { SectionProps } from "./types";

export async function MenuSection({ data }: SectionProps<"menu">) {
  const [menu, options] = await Promise.all([loadMenuWeek(data.week ?? 1), loadOptions()]);
  const optionList = options.map((o) => ({ slug: o.slug, name: o.name }));
  return (
    <SectionShell tone={data.tone} anchor={data.anchor} className="overflow-clip">
      <SectionHeader kicker={data.kicker} heading={data.heading} body={data.body} inverted={data.tone === "brand"} />
      {data.layout === "table" ? (
        <MenuWeek days={menu.days} media={menu.media} options={optionList} />
      ) : (
        <MenuCarousel days={menu.days} media={menu.media} options={optionList} />
      )}
      {data.footnote ? <p className="mt-8 max-w-3xl text-small text-ink-muted">{data.footnote}</p> : null}
    </SectionShell>
  );
}
