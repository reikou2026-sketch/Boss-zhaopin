import { describe, expect, it } from "vitest";
import { scoreJob } from "./ruleEngine";
import type { JobListing, SearchRules } from "./types";

const baseRules: SearchRules = {
  keywords: ["产品经理"],
  city: "上海",
  minSalaryK: 15,
  publishWithinDays: 3,
  requiredTitleKeywords: ["产品"],
  strongMatchTerms: ["双休", "周末双休", "五天制"],
  exclusionTerms: ["大小周", "单休", "外包", "派遣"],
  bonusTerms: ["近地铁", "不加班"],
};

const baseJob: JobListing = {
  id: "job-1",
  title: "产品经理",
  company: "示例科技",
  salary: "18-25K",
  location: "上海",
  experience: "3-5年",
  education: "本科",
  description: "周末双休✅，不加班，近地铁",
  url: "https://example.test/job/1",
  updatedAt: "2026-06-22T08:00:00.000Z",
  collectedAt: "2026-06-22T09:00:00.000Z",
};

describe("scoreJob", () => {
  it("keeps and scores jobs with strong and bonus matches", () => {
    const result = scoreJob(baseJob, baseRules, new Date("2026-06-22T12:00:00.000Z"));

    expect(result.status).toBe("kept");
    expect(result.score).toBe(70);
    expect(result.strongMatches).toEqual(["双休", "周末双休"]);
    expect(result.bonusMatches).toEqual(["近地铁", "不加班"]);
  });

  it("excludes jobs when an exclusion term is present even if bonus terms match", () => {
    const result = scoreJob(
      { ...baseJob, description: "大小周，但是不加班，近地铁" },
      baseRules,
      new Date("2026-06-22T12:00:00.000Z"),
    );

    expect(result.status).toBe("excluded");
    expect(result.riskMatches).toEqual(["大小周"]);
    expect(result.score).toBe(0);
  });

  it("marks jobs as pending when rest days are not stated and no exclusion is present", () => {
    const result = scoreJob(
      { ...baseJob, description: "团队稳定，五险一金", salary: "18-25K" },
      baseRules,
      new Date("2026-06-22T12:00:00.000Z"),
    );

    expect(result.status).toBe("pending");
    expect(result.explanations.some((item) => item.kind === "pending")).toBe(true);
  });
});
