import { describe, expect, it } from "vitest";
import { normalizeJobText } from "./normalizer";

describe("normalizeJobText", () => {
  it("keeps rest-day terms searchable when punctuation, whitespace, and emoji are present", () => {
    expect(normalizeJobText("周末 双休✅！！")).toContain("周末双休");
  });
});
