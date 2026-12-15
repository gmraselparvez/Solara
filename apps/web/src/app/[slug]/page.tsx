import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PageSections } from "@/components/sections/page-sections";
import { loadPage } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";

/**
 * Every other page created in the dashboard (calculator, plans, about, ...).
 * The slug is request-time data, so it is awaited inside <Suspense> and the
 * rest of the layout still prerenders as a static shell.
 */
export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return pageMetadata(slug);
}

export default function CmsPage({ params }: PageProps<"/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      {params.then(({ slug }) => (
        <CmsPageContent slug={slug} />
      ))}
    </Suspense>
  );
}

async function CmsPageContent({ slug }: { slug: string }) {
  if (slug === "home") notFound(); // served at "/"
  const page = await loadPage(slug);
  if (!page) notFound();
  return <PageSections page={page} />;
}
