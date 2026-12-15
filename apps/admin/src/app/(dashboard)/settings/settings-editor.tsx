"use client";

import { useRouter } from "next/navigation";
import { Tab, TabList } from "@astryxdesign/core/TabList";
import type { FieldDef } from "@salora/cms/fields";
import type { SettingsGroup } from "@salora/cms/settings";
import { saveSettingsAction } from "@/actions/content";
import { FieldsForm } from "@/components/forms/fields-form";
import type { MediaItem } from "@/components/media/media-picker";

export function SettingsEditor({
  active,
  groups,
  description,
  fields,
  initialValue,
  media,
}: {
  active: SettingsGroup;
  groups: { key: SettingsGroup; label: string }[];
  description: string;
  fields: readonly FieldDef[];
  initialValue: Record<string, unknown>;
  media: MediaItem[];
}) {
  const router = useRouter();
  return (
    <div>
      <TabList value={active} onChange={(v) => router.push(`/settings?group=${v}`)} overflow="auto">
        {groups.map((g) => (
          <Tab key={g.key} value={g.key} label={g.label} />
        ))}
      </TabList>
      <div className="mt-6 rounded-card border border-line bg-white p-6">
        <p className="mb-5 text-ink-muted">{description}</p>
        <FieldsForm fields={fields} initialValue={initialValue} media={media} onSave={(value) => saveSettingsAction(active, value)} />
      </div>
    </div>
  );
}
