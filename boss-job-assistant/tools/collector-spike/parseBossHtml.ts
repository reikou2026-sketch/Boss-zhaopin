import * as cheerio from "cheerio";
import type { JobListing } from "../../src/domain/types";
import { resolveSafeBossJobUrl } from "../../src/domain/jobUrl";

function text($el: ReturnType<cheerio.CheerioAPI>, selector: string): string {
  return $el.find(selector).first().text().trim();
}

export function parseBossSearchHtml(html: string, baseUrl: string): JobListing[] {
  const $ = cheerio.load(html);
  const now = new Date().toISOString();

  return $(".job-card-wrapper").toArray().map((element, index) => {
    const $card = $(element);
    const relativeUrl = $card.attr("href") ?? "";
    const url = resolveSafeBossJobUrl(relativeUrl, baseUrl);
    const tags = $card.find(".tag-list li").toArray().map((tag) => $(tag).text().trim()).filter(Boolean);

    return {
      id: url ? relativeUrl : `visible-${index}`,
      title: text($card, ".job-name"),
      company: text($card, ".company-name"),
      salary: text($card, ".salary"),
      location: text($card, ".job-area"),
      experience: tags[0] ?? "",
      education: tags[1] ?? "",
      description: text($card, ".job-desc"),
      url,
      updatedAt: null,
      collectedAt: now,
    };
  });
}
