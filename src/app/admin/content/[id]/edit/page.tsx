import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { updateContentBlockAction } from "@/actions/admin-catalog";
import { ContentBlockForm } from "@/components/admin/content-block-form";
import { AdminBanner } from "@/components/admin/ui";
import { getAdminContentBlock } from "@/lib/admin";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const metadata: Metadata = { title: "Edit content block" };

export default async function EditContentBlockPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const query = await searchParams;
  const blockId = Number(id);
  if (!Number.isInteger(blockId) || blockId <= 0) notFound();

  const block = await getAdminContentBlock(blockId);
  if (!block) notFound();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        href="/admin/content"
        className="text-bean-500 hover:text-bean-900 inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Editorial content
      </Link>

      {query.saved === "1" ? (
        <AdminBanner tone="success">Content saved and the public pages revalidated.</AdminBanner>
      ) : null}

      <div>
        <p className="text-copper-600 text-[0.62rem] font-bold tracking-[0.2em] uppercase">
          {block.group} · {block.key}
        </p>
        <h1 className="mt-1.5 text-3xl">{block.title}</h1>
        <p className="text-bean-500 mt-2 text-sm leading-relaxed">
          The key is permanent — changing it would break the page that reads this block.
        </p>
      </div>

      <div className="border-bean-900/8 shadow-card rounded-3xl border bg-white/60 p-5 sm:p-7">
        <ContentBlockForm
          action={updateContentBlockAction}
          blockId={block.id}
          defaults={{
            title: block.title,
            body: block.body,
            group: block.group,
            sortOrder: block.sortOrder,
          }}
        />
      </div>
    </div>
  );
}
