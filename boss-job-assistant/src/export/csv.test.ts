import { describe, expect, it } from "vitest";
import { toJobCsv } from "./csv";
import type { ScoredJob } from "../domain/types";

const scoredJob: ScoredJob = {
  status: "kept",
  score: 70,
  strongMatches: ["双休"],
  bonusMatches: ["近地铁", "不加班"],
  riskMatches: [],
  reviewStatus: "unseen",
  explanations: [{ kind: "strong", term: "双休", message: "命中强匹配：双休" }],
  job: {
    id: "job-1",
    title: "产品经理",
    company: "示例科技",
    salary: "18-25K",
    location: "上海",
    experience: "3-5年",
    education: "本科",
    description: "周末双休",
    url: "https://example.test/job/1",
    updatedAt: "2026-06-22T08:00:00.000Z",
    collectedAt: "2026-06-22T09:00:00.000Z",
  },
};

describe("toJobCsv", () => {
  it("exports visible job fields and match explanations", () => {
    const csv = toJobCsv([scoredJob]);

    expect(csv).toContain("岗位,公司,薪资,地点,状态,分数,强匹配,加分项,风险项,链接");
    expect(csv).toContain("产品经理");
    expect(csv).toContain("双休");
    expect(csv).toContain("https://example.test/job/1");
  });
});
