import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { parseBossSearchHtml } from "./parseBossHtml";

const currentDir = dirname(fileURLToPath(import.meta.url));

describe("parseBossSearchHtml", () => {
  it("extracts visible fields from a Boss 招聘 search result page", () => {
    const html = readFileSync(join(currentDir, "fixtures/search-results.html"), "utf8");
    const jobs = parseBossSearchHtml(html, "https://www.zhipin.com/web/geek/job");

    expect(jobs).toHaveLength(1);
    expect(jobs[0]).toMatchObject({
      title: "产品经理",
      company: "示例科技",
      salary: "18-25K",
      location: "上海",
      experience: "3-5年",
      education: "本科",
      description: "周末双休✅，不加班，近地铁",
      url: "https://www.zhipin.com/job_detail/abc.html",
      updatedAt: null,
    });
    expect(jobs[0].collectedAt).toMatch(
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/,
    );
  });

  it("drops non-Boss and non-HTTPS job links from scraped cards", () => {
    const html = [
      '<a class="job-card-wrapper" href="javascript:alert(1)">',
      '<span class="job-name">恶意岗位</span>',
      '<span class="company-name">异常公司</span>',
      '<span class="salary">20-30K</span>',
      '<span class="job-area">上海</span>',
      '<ul class="tag-list"><li>3-5年</li><li>本科</li></ul>',
      '<span class="job-desc">双休</span>',
      "</a>",
      '<a class="job-card-wrapper" href="https://evil.example/job/1">',
      '<span class="job-name">外站岗位</span>',
      '<span class="company-name">外站公司</span>',
      '<span class="salary">20-30K</span>',
      '<span class="job-area">上海</span>',
      "</a>",
    ].join("");

    const jobs = parseBossSearchHtml(html, "https://www.zhipin.com/web/geek/job");

    expect(jobs).toHaveLength(2);
    expect(jobs.map((job) => job.url)).toEqual(["", ""]);
    expect(jobs.map((job) => job.id)).toEqual(["visible-0", "visible-1"]);
  });
});
