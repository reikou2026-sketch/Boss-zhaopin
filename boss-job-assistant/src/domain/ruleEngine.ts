import { findMatchedTerms } from "./normalizer";
import { parseMonthlySalaryK } from "./salary";
import type { JobListing, ScoredJob, ScoreExplanation, SearchRules } from "./types";

function daysBetween(now: Date, isoDate: string | null): number | null {
  if (!isoDate) {
    return null;
  }

  const timestamp = Date.parse(isoDate);
  if (Number.isNaN(timestamp)) {
    return null;
  }

  return Math.floor((now.getTime() - timestamp) / 86_400_000);
}

function allSearchableText(job: JobListing): string {
  return [
    job.title,
    job.company,
    job.salary,
    job.location,
    job.experience,
    job.education,
    job.description,
    job.companySize ?? "",
    job.industry ?? "",
    job.hrActiveText ?? "",
  ].join(" ");
}

function excluded(job: JobListing, rules: SearchRules, now: Date): ScoreExplanation | null {
  if (rules.city && !job.location.includes(rules.city)) {
    return { kind: "hard-filter", term: rules.city, message: "城市不匹配" };
  }

  if (rules.requiredTitleKeywords.length > 0 && findMatchedTerms(job.title, rules.requiredTitleKeywords).length === 0) {
    return { kind: "hard-filter", term: rules.requiredTitleKeywords.join(","), message: "岗位标题缺少必需关键词" };
  }

  if (rules.minSalaryK !== null) {
    const salary = parseMonthlySalaryK(job.salary);
    if (salary && salary.maxK < rules.minSalaryK) {
      return { kind: "hard-filter", term: String(rules.minSalaryK), message: "薪资低于最低要求" };
    }
  }

  if (rules.publishWithinDays !== null) {
    const ageDays = daysBetween(now, job.updatedAt);
    if (ageDays !== null && ageDays > rules.publishWithinDays) {
      return { kind: "hard-filter", term: String(rules.publishWithinDays), message: "发布时间超过范围" };
    }
  }

  return null;
}

export function scoreJob(job: JobListing, rules: SearchRules, now = new Date()): ScoredJob {
  const text = allSearchableText(job);
  const strongMatches = findMatchedTerms(text, rules.strongMatchTerms);
  const bonusMatches = findMatchedTerms(text, rules.bonusTerms);
  const riskMatches = findMatchedTerms(text, rules.exclusionTerms);
  const hardFilter = excluded(job, rules, now);
  const explanations: ScoreExplanation[] = [];

  if (hardFilter) {
    return {
      job,
      status: "excluded",
      score: 0,
      strongMatches,
      bonusMatches,
      riskMatches,
      explanations: [hardFilter],
      reviewStatus: "unseen",
    };
  }

  if (riskMatches.length > 0) {
    return {
      job,
      status: "excluded",
      score: 0,
      strongMatches,
      bonusMatches,
      riskMatches,
      explanations: riskMatches.map((term) => ({ kind: "risk", term, message: `命中排除词：${term}` })),
      reviewStatus: "unseen",
    };
  }

  explanations.push(
    ...strongMatches.map((term) => ({ kind: "strong" as const, term, message: `命中强匹配：${term}` })),
    ...bonusMatches.map((term) => ({ kind: "bonus" as const, term, message: `命中加分项：${term}` })),
  );

  if (strongMatches.length === 0) {
    explanations.push({ kind: "pending", term: "休息制", message: "未明确写休息制，等待人工确认" });
    return {
      job,
      status: "pending",
      score: bonusMatches.length * 10,
      strongMatches,
      bonusMatches,
      riskMatches,
      explanations,
      reviewStatus: "unseen",
    };
  }

  return {
    job,
    status: "kept",
    score: 50 + bonusMatches.length * 10,
    strongMatches,
    bonusMatches,
    riskMatches,
    explanations,
    reviewStatus: "unseen",
  };
}
