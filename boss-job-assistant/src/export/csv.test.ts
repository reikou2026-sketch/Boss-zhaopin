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
  it("exports exact columns and joins match arrays with pipes", () => {
    expect(toJobCsv([scoredJob])).toBe(
      [
        "岗位,公司,薪资,地点,状态,分数,强匹配,加分项,风险项,链接",
        "产品经理,示例科技,18-25K,上海,kept,70,双休,近地铁|不加班,,https://example.test/job/1",
      ].join("\n"),
    );
  });

  it("quotes comma, quote, newline, and carriage return cells exactly", () => {
    const csv = toJobCsv([
      {
        ...scoredJob,
        status: "excluded",
        score: 12,
        strongMatches: ['强"匹配'],
        bonusMatches: ["近地铁", "可远程"],
        riskMatches: ["加班\r多"],
        job: {
          ...scoredJob.job,
          id: "job-2",
          title: "运营,经理",
          company: '引号"公司',
          salary: "18-25K\n13薪",
          location: "上海\r徐汇",
          url: "https://example.test/job/2?tag=a,b",
        },
      },
    ]);

    expect(csv).toBe(
      [
        "岗位,公司,薪资,地点,状态,分数,强匹配,加分项,风险项,链接",
        '"运营,经理","引号""公司","18-25K\n13薪","上海\r徐汇",excluded,12,"强""匹配",近地铁|可远程,"加班\r多","https://example.test/job/2?tag=a,b"',
      ].join("\n"),
    );
  });

  it("prefixes spreadsheet formula-like cells with an apostrophe", () => {
    const csv = toJobCsv([
      {
        ...scoredJob,
        strongMatches: ["=双休"],
        bonusMatches: ["+地铁"],
        riskMatches: ["@风险"],
        job: {
          ...scoredJob.job,
          title: '=HYPERLINK("https://evil.example")',
          company: "+SUM(1,1)",
          location: "@上海",
          url: "-2+3",
        },
      },
    ]);

    expect(csv.split("\n")[1]).toBe(
      '"\'=HYPERLINK(""https://evil.example"")","\'+SUM(1,1)",18-25K,\'@上海,kept,70,\'=双休,\'+地铁,\'@风险,\'-2+3',
    );
  });
});
