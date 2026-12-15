import { Wand2 } from "lucide-react";

import { updateWizardRuleAction } from "@/actions/admin-orders";
import { WizardRuleForm } from "@/components/admin/wizard-rule-form";
import { AdminBanner, AdminPageHeader, AdminPanel } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";
import { getAdminCatalogOptions } from "@/lib/admin";
import { DRINK_STYLE_LABELS, FLAVOR_PREF_LABELS } from "@/lib/constants";
import { db } from "@/lib/db";

export const metadata = { title: "Wizard rules" };

export default async function AdminWizardPage() {
  const [rules, options] = await Promise.all([
    db.wizardRule.findMany({
      include: {
        brewMethod: { select: { id: true, name: true, slug: true } },
        origin: { select: { id: true, country: true } },
        product: { select: { id: true, name: true } },
      },
      orderBy: [{ brewMethod: { sortOrder: "asc" } }, { priority: "desc" }, { id: "asc" }],
    }),
    getAdminCatalogOptions(),
  ]);

  const grouped = new Map<number, { name: string; slug: string; rules: typeof rules }>();
  for (const rule of rules) {
    const entry = grouped.get(rule.brewMethod.id) ?? {
      name: rule.brewMethod.name,
      slug: rule.brewMethod.slug,
      rules: [],
    };
    entry.rules.push(rule);
    grouped.set(rule.brewMethod.id, entry);
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Coffee Hub"
        title="Brew wizard rules"
        description={`${rules.length} rules map every combination of brewing method, drink style, and flavor preference to an origin, roast, and grind. The public wizard reads these values directly.`}
      />

      <AdminBanner tone="info">
        <p>
          Rules are matched by exact method, drink style, and flavor preference. Keep the rationale
          customer-facing — it appears in the wizard result as the explanation for the
          recommendation.
        </p>
      </AdminBanner>

      <div className="space-y-6">
        {[...grouped.entries()].map(([methodId, group]) => (
          <AdminPanel
            key={methodId}
            title={`${group.name} · ${group.rules.length} rule${group.rules.length === 1 ? "" : "s"}`}
            description={`/wizard?method=${group.slug}`}
            action={<Badge tone="outline">{group.slug}</Badge>}
          >
            <div className="grid gap-5 p-5 lg:grid-cols-2">
              {group.rules.map((rule) => (
                <div
                  key={rule.id}
                  className="border-bean-900/10 bg-cream-50/50 rounded-2xl border p-4"
                >
                  <div className="mb-3 flex flex-wrap items-center gap-1.5">
                    <Badge tone="neutral">{DRINK_STYLE_LABELS[rule.drinkStyle]}</Badge>
                    <Badge tone="gold">{FLAVOR_PREF_LABELS[rule.flavorPref]}</Badge>
                    <span className="text-bean-300 ml-auto inline-flex items-center gap-1 text-[0.6rem]">
                      <Wand2 className="size-3" aria-hidden="true" />#{rule.id}
                    </span>
                  </div>
                  <WizardRuleForm
                    action={updateWizardRuleAction}
                    rule={{
                      id: rule.id,
                      brewMethod: group.name,
                      drinkStyle: rule.drinkStyle,
                      flavorPref: rule.flavorPref,
                      originId: rule.originId,
                      productId: rule.productId,
                      roastLevel: rule.roastLevel,
                      grindSize: rule.grindSize,
                      rationale: rule.rationale,
                      priority: rule.priority,
                    }}
                    origins={options.origins.map((origin) => ({
                      id: origin.id,
                      country: origin.country,
                    }))}
                    products={options.products}
                  />
                </div>
              ))}
            </div>
          </AdminPanel>
        ))}
      </div>
    </div>
  );
}
