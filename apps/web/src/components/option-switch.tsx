"use client";

import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";

/** Lean / Cut / Balance / Build switch, shared by the menu, calculator, plans and checkout. */
export function OptionSwitch({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { slug: string; name: string }[];
  value: string;
  onChange: (slug: string) => void;
}) {
  return (
    // Segments are 24px by default; give them a thumb-sized target (44px on phones, 40px above).
    <SegmentedControl label={label} value={value} onChange={onChange} size="lg" className="max-w-full [&_[role=radio]]:min-h-11 md:[&_[role=radio]]:min-h-10">
      {options.map((o) => (
        <SegmentedControlItem key={o.slug} value={o.slug} label={o.name} />
      ))}
    </SegmentedControl>
  );
}
