import { describe, expect, it } from "vitest";

import { findWizardRule, isCompleteAnswers, type MatchableRule } from "@/lib/wizard";

const rules: MatchableRule[] = [
  { brewMethodId: 1, drinkStyle: "BLACK", flavorPref: "FRUITY_ACIDIC" },
  { brewMethodId: 1, drinkStyle: "BLACK", flavorPref: "CLASSIC" },
  { brewMethodId: 1, drinkStyle: "WITH_MILK", flavorPref: "CLASSIC" },
  { brewMethodId: 2, drinkStyle: "BLACK", flavorPref: "CLASSIC" },
];

describe("findWizardRule", () => {
  it("matches on all three answers", () => {
    expect(
      findWizardRule(rules, {
        brewMethodId: 1,
        drinkStyle: "BLACK",
        flavorPref: "CLASSIC",
      }),
    ).toEqual(rules[1]);
  });

  it("does not match partial combinations", () => {
    expect(
      findWizardRule(rules, {
        brewMethodId: 1,
        drinkStyle: "WITH_MILK",
        flavorPref: "FRUITY_ACIDIC",
      }),
    ).toBeNull();
    expect(
      findWizardRule(rules, {
        brewMethodId: 3,
        drinkStyle: "BLACK",
        flavorPref: "CLASSIC",
      }),
    ).toBeNull();
  });

  it("returns the first matching rule when duplicates exist", () => {
    const duplicate = { brewMethodId: 1, drinkStyle: "BLACK", flavorPref: "CLASSIC" } as const;
    expect(findWizardRule([...rules, duplicate], duplicate)).toEqual(rules[1]);
  });
});

describe("isCompleteAnswers", () => {
  it("accepts a full answer set", () => {
    expect(isCompleteAnswers({ brewMethodId: 4, drinkStyle: "BLACK", flavorPref: "CLASSIC" })).toBe(
      true,
    );
  });

  it("rejects missing or invalid answers", () => {
    expect(isCompleteAnswers({})).toBe(false);
    expect(isCompleteAnswers({ brewMethodId: 4 })).toBe(false);
    expect(
      isCompleteAnswers({
        brewMethodId: 0,
        drinkStyle: "BLACK",
        flavorPref: "CLASSIC",
      }),
    ).toBe(false);
  });
});
