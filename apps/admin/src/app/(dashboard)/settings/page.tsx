import { getSettingsData } from "@salora/cms/mutations";
import { DEFAULT_SETTINGS, SETTINGS_GROUPS, SETTINGS_GROUP_KEYS, type SettingsGroup } from "@salora/cms/settings";
import { requireEditor } from "@/lib/auth";
import { loadMediaItems } from "@/lib/media";
import { PageHeader } from "@/components/page-header";
import { SettingsEditor } from "./settings-editor";

export default async function SettingsPage({ searchParams }: PageProps<"/settings">) {
  const { group } = await searchParams;
  const { db } = await requireEditor();
  const [data, media] = await Promise.all([getSettingsData(db), loadMediaItems(db)]);
  const active: SettingsGroup = SETTINGS_GROUP_KEYS.includes(group as SettingsGroup) ? (group as SettingsGroup) : "brand";

  return (
    <>
      <PageHeader title="Settings" description="Brand, navigation, contact, footer, search, design and calculator settings for the whole website." />
      <SettingsEditor
        key={active}
        active={active}
        groups={SETTINGS_GROUP_KEYS.map((key) => ({ key, label: SETTINGS_GROUPS[key].label }))}
        description={SETTINGS_GROUPS[active].description}
        fields={SETTINGS_GROUPS[active].fields}
        initialValue={(data[active] as Record<string, unknown>) ?? (DEFAULT_SETTINGS[active] as Record<string, unknown>)}
        media={media}
      />
    </>
  );
}
