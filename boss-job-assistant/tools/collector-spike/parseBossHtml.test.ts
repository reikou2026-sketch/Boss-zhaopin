import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { parseBossSearchHtml } from "./parseBossHtml";

const currentDir = dirname(fileURLToPath(import.meta.url));

describe("parseBossSearchHtml", () => {
  it("extracts visible fields from a Boss 招聘 search result page", () => {
    const html = readFileSync(join(currentDir, "fixtures/search-results.html"), "utf8");
    const jobs = parseBossSearchHtml(html, "https://www.example.test/web/geek/job");

    expect(jobs).toHaveLength(1);
    expect(jobs[0]).toMatchObject({
      title: "产品经理",
      company: "示例科技",
      salary: "18-25K",
      location: "上海",
      experience: "3-5年",
      education: "本科",
      description: "周末双休✅，不加班，近地铁",
      url: "https://www.example.test/job_detail/abc.html",
      updatedAt: null,
    });
    expect(jobs[0].collectedAt).toMatch(
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/,
    );
  });
});
