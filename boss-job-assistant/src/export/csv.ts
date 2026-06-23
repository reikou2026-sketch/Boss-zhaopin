import type { ScoredJob } from "../domain/types";

function cell(value: string | number): string {
  const rawText = String(value);
  const text = /^[=+\-@]/.test(rawText) ? `'${rawText}` : rawText;
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export function toJobCsv(jobs: ScoredJob[]): string {
  const header = ["岗位", "公司", "薪资", "地点", "状态", "分数", "强匹配", "加分项", "风险项", "链接"];
  const rows = jobs.map((item) => [
    item.job.title,
    item.job.company,
    item.job.salary,
    item.job.location,
    item.status,
    item.score,
    item.strongMatches.join("|"),
    item.bonusMatches.join("|"),
    item.riskMatches.join("|"),
    item.job.url,
  ]);

  return [header, ...rows].map((row) => row.map(cell).join(",")).join("\n");
}
