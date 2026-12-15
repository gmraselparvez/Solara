import { notFound } from "next/navigation";
import { getPageForEdit } from "@salora/cms/mutations";
import { SECTION_TYPES, SECTION_TYPE_KEYS, isSectionType } from "@salora/cms/sections";
import { requireEditor } from "@/lib/auth";
import { loadMediaItems } from "@/lib/media";
import { PageHeader } from "@/components/page-header";
import { PageMetaForm } from "./page-meta-form";
import { SectionEditor } from "./section-editor";
import { AddSection } from "./add-section";

export default async function EditPage({ params }: PageProps<"/pages/[id]">) {
  const { id } = await params;
  const { db } = await requireEditor();
  const [page, media] = await Promise.all([getPageForEdit(db, id).catch(() => null), loadMediaItems(db)]);
  if (!page) notFound();

  return (
    <>
      <PageHeader title={page.title} description={page.slug === "home" ? "Home page ( / )" : `/${page.slug}`} />

      <section aria-labelledby="sections-heading">
        <h2 id="sections-heading" className="mb-4 text-heading">
          Sections
        </h2>
        <ol className="space-y-3">
          {page.page_sections.map((section, index) =>
            isSectionType(section.type) ? (
              <li key={section.id}>
                <SectionEditor
                  pageId={page.id}
                  section={{ id: section.id, type: section.type, isVisible: section.is_visible, data: (section.data ?? {}) as Record<string, unknown> }}
                  label={SECTION_TYPES[section.type].label}
                  description={SECTION_TYPES[section.type].description}
                  fields={SECTION_TYPES[section.type].fields}
                  media={media}
                  isFirst={index === 0}
                  isLast={index === page.page_sections.length - 1}
                />
              </li>
            ) : null,
          )}
        </ol>
        <AddSection
          pageId={page.id}
          types={SECTION_TYPE_KEYS.map((key) => ({ value: key, label: SECTION_TYPES[key].label, description: SECTION_TYPES[key].description }))}
        />
      </section>

      <section className="mt-12" aria-labelledby="page-settings-heading">
        <h2 id="page-settings-heading" className="mb-4 text-heading">
          Page settings
        </h2>
        <PageMetaForm
          page={{
            id: page.id,
            slug: page.slug,
            title: page.title,
            seo_title: page.seo_title,
            seo_description: page.seo_description,
            og_image_id: page.og_image_id,
            is_published: page.is_published,
          }}
          media={media}
        />
      </section>
    </>
  );
}
