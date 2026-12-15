import type { DrinkStyle, FlavorPref } from "@/lib/constants";

export type WizardAnswers = {
  brewMethodId: number;
  drinkStyle: DrinkStyle;
  flavorPref: FlavorPref;
};

export type MatchableRule = {
  brewMethodId: number;
  drinkStyle: DrinkStyle;
  flavorPref: FlavorPref;
};

/**
 * The wizard is deliberately rule-based (SRS §1.3): a rule is the unique
 * mapping of (brewing tool, drink style, flavor preference) to a
 * recommendation. The database enforces the same uniqueness constraint.
 */
export function findWizardRule<T extends MatchableRule>(
  rules: readonly T[],
  answers: WizardAnswers,
): T | null {
  return (
    rules.find(
      (rule) =>
        rule.brewMethodId === answers.brewMethodId &&
        rule.drinkStyle === answers.drinkStyle &&
        rule.flavorPref === answers.flavorPref,
    ) ?? null
  );
}

export function isCompleteAnswers(answers: Partial<WizardAnswers>): answers is WizardAnswers {
  return (
    typeof answers.brewMethodId === "number" &&
    Number.isInteger(answers.brewMethodId) &&
    answers.brewMethodId > 0 &&
    (answers.drinkStyle === "BLACK" || answers.drinkStyle === "WITH_MILK") &&
    (answers.flavorPref === "FRUITY_ACIDIC" || answers.flavorPref === "CLASSIC")
  );
}
