import { describe, expect, it } from "vitest";
import type { ItemReport } from "@lost-found/shared";
import { matchReports } from "./matcher.js";
import { tokenSimilarity } from "./text-similarity.js";

function report(overrides: Partial<ItemReport> = {}): ItemReport {
  return {
    id: crypto.randomUUID(),
    type: "LOST",
    title: "Black backpack",
    description: "Black backpack containing a laptop charger",
    category: "Bags",
    color: "Black",
    location: "University library",
    occurredAt: "2026-08-17T14:00:00.000Z",
    createdAt: "2026-08-17T15:00:00.000Z",
    ...overrides,
  };
}

describe("matchReports", () => {
  it("rates the library backpack example as a high-confidence match", () => {
    const found = report({
      type: "FOUND",
      title: "Dark backpack",
      description: "Dark backpack discovered beside the library entrance",
      color: "Dark",
      location: "Library entrance",
      occurredAt: "2026-08-17T18:15:00.000Z",
    });

    const result = matchReports(report(), found);

    expect(result?.confidence).toBe("HIGH");
    expect(result?.score).toBeGreaterThanOrEqual(80);
    expect(result?.reasons).toEqual(expect.arrayContaining([expect.stringContaining("Colors appear related")]));
  });

  it("strongly penalizes a category mismatch even when color and place overlap", () => {
    const foundPhone = report({
      type: "FOUND",
      title: "Black phone",
      description: "Black phone found by the library",
      category: "Electronics",
    });

    const result = matchReports(report(), foundPhone);

    expect(result?.score).toBeLessThan(40);
    expect(result?.confidence).toBe("LOW");
  });

  it("reduces confidence substantially for otherwise similar reports two weeks apart", () => {
    const close = report({ type: "FOUND", occurredAt: "2026-08-17T18:00:00.000Z" });
    const distant = report({ type: "FOUND", occurredAt: "2026-08-31T18:00:00.000Z" });

    const closeResult = matchReports(report(), close);
    const distantResult = matchReports(report(), distant);

    expect(closeResult).not.toBeNull();
    expect(distantResult).not.toBeNull();
    expect(closeResult!.score - distantResult!.score).toBeGreaterThanOrEqual(15);
  });

  it("compares reports safely when optional signals are absent", () => {
    const lost = report({ color: null, location: null, occurredAt: null });
    const found = report({ type: "FOUND", color: null, location: null, occurredAt: null });

    const result = matchReports(lost, found);

    expect(result?.score).toBeGreaterThan(60);
    expect(result?.reasons).toContain("Score was normalized around the details both reports provide");
  });

  it("treats a specific location as similar to its parent place", () => {
    expect(tokenSimilarity("library", "library entrance")).toBeGreaterThan(0.7);
  });

  it("never compares reports of the same type", () => {
    expect(matchReports(report(), report())).toBeNull();
  });
});
