import { describe, expect, it } from "vitest";
import { findMatchedTerms, normalizeJobText } from "./normalizer";

describe("normalizeJobText", () => {
  it("keeps rest-day terms searchable when punctuation, whitespace, and emoji are present", () => {
    expect(normalizeJobText("周末 双休✅！！")).toContain("周末双休");
  });

  it("normalizes full-width characters and line breaks", () => {
    expect(normalizeJobText("五天制\n朝九晚六")).toBe("五天制朝九晚六");
  });
});

describe("findMatchedTerms", () => {
  it("matches user terms against normalized job text", () => {
    expect(findMatchedTerms("福利：双 休🌈，近地铁", ["双休", "近地铁", "不加班"])).toEqual([
      "双休",
      "近地铁",
    ]);
  });
});
