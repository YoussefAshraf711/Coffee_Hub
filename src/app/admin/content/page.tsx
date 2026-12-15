import Link from "next/link";
import { BookOpen, Pencil } from "lucide-react";

import { AdminPageHeader, AdminPanel } from "@/components/admin/ui";
import { buttonStyles } from "@/components/ui/button";
import { db } from "@/lib/db";
import { formatDateTime } from "@/lib/format";

export const metadata = { title: "Editorial content" };

const GROUP_META: Record<string, { label: string; description: string }> = {
  learn: {
    label: "Learn",
    description: "Brewing guides, glossary entries, and the shipping & contact panels.",
  },
  hub: {
    label: "Coffee Hub",
    description: "Overview copy and section intros for the encyclopedia.",
  },
  about: {
    label: "About",
    description: "The story, sourcing principles, and team copy.",
  },
};

export default async function AdminContentPage() {
  const blocks = await db.contentBlock.findMany({
    orderBy: [{ group: "asc" }, { sortOrder: "asc" }, { id: "asc" }],
  });

  const groups = [...new Set(blocks.map((block) => block.group))];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Encyclopedia"
        title="Editorial content"
        description={`${blocks.length} content blocks power the Learn, Coffee Hub, and About pages. Changes publish immediately after saving.`}
      />

      <div className="space-y-6">
        {groups.map((group) => {
          const meta = GROUP_META[group] ?? {
            label: group,
            description: "Custom content group.",
          };
          const groupBlocks = blocks.filter((block) => block.group === group);
          return (
            <AdminPanel key={group} title={meta.label} description={meta.description}>
              <ul className="divide-bean-900/8 divide-y">
                {groupBlocks.map((block) => (
                  <li
                    key={block.id}
                    className="hover:bg-cream-50/60 flex flex-wrap items-center gap-3 px-5 py-4"
                  >
                    <span className="bg-cream-100 text-copper-600 flex size-9 shrink-0 items-center justify-center rounded-full">
                      <BookOpen className="size-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-bean-900 text-sm font-semibold">{block.title}</p>
                      <p className="text-bean-400 text-[0.62rem]">
                        key: <code className="font-mono">{block.key}</code> · {block.body.length}{" "}
                        characters · updated {formatDateTime(block.updatedAt)}
                      </p>
                    </div>
                    <Link
                      href={`/admin/content/${block.id}/edit`}
                      className={buttonStyles({ variant: "outline", size: "sm" })}
                    >
                      <Pencil className="size-3.5" aria-hidden="true" />
                      Edit
                    </Link>
                  </li>
                ))}
              </ul>
            </AdminPanel>
          );
        })}
      </div>
    </div>
  );
}
