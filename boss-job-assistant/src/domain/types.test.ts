import { describe, expect, it } from "vitest";
import "./types";
import type { JobListing, SearchRules } from "./types";

describe("domain types", () => {
  it("supports a per-task rule configuration and a collected job", () => {
    const rules: SearchRules = {
      keywords: ["产品经理"],
      city: "上海",
      minSalaryK: 15,
      publishWithinDays: 3,
      requiredTitleKeywords: ["产品"],
      strongMatchTerms: ["双休", "周末双休"],
      exclusionTerms: ["大小周", "外包"],
      bonusTerms: ["近地铁", "不加班"],
    };

    const job: JobListing = {
      id: "boss-1",
      title: "产品经理",
      company: "示例科技",
      salary: "15-25K",
      location: "上海",
      experience: "3-5年",
      education: "本科",
      description: "周末双休，近地铁",
      url: "https://example.test/job/1",
      updatedAt: "2026-06-22T10:00:00.000Z",
      collectedAt: "2026-06-22T10:05:00.000Z",
    };

    expect(rules.strongMatchTerms).toContain("双休");
    expect(job.title).toBe("产品经理");
  });
});
