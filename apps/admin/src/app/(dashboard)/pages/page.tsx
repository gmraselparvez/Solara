import Link from "next/link";
import { Badge } from "@astryxdesign/core/Badge";
import { listPages } from "@salora/cms/mutations";
import { requireEditor } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { NewPageForm } from "./new-page-form";

export default async function PagesPage() {
  const { db } = await requireEditor();
  const pages = await listPages(db);
  const siteUrl = process.env.WEB_URL ?? "";

  return (
    <>
      <PageHeader title="Pages" description="Each page is built from sections you can edit, reorder, hide or add." />
      <ul className="divide-y divide-line rounded-card border border-line bg-white">
        {pages.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <Link href={`/pages/${p.id}`} className="font-semibold text-ink hover:text-brand">
                {p.title}
              </Link>
              <p className="text-small text-ink-muted">
                {p.slug === "home" ? "/" : `/${p.slug}`} · {p.page_sections[0]?.count ?? 0} sections
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant={p.is_published ? "success" : "neutral"} label={p.is_published ? "Published" : "Draft"} />
              {p.is_published && siteUrl ? (
                <a className="text-small text-brand underline" href={`${siteUrl}/${p.slug === "home" ? "" : p.slug}`} target="_blank" rel="noopener noreferrer">
                  View
                </a>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
      <section className="mt-10">
        <h2 className="mb-4 text-heading">Add a page</h2>
        <NewPageForm />
      </section>
    </>
  );
}
