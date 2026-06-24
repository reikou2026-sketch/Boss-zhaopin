export type ReviewStatus = "unseen" | "seen" | "saved" | "applied" | "ignored";

export type FilterStatus = "kept" | "excluded" | "pending";

export type SearchRules = {
  keywords: string[];
  city: string;
  minSalaryK: number | null;
  publishWithinDays: number | null;
  requiredTitleKeywords: string[];
  strongMatchTerms: string[];
  exclusionTerms: string[];
  bonusTerms: string[];
};

export type JobListing = {
  id: string;
  title: string;
  company: string;
  salary: string;
  location: string;
  experience: string;
  education: string;
  description: string;
  url: string;
  updatedAt: string | null;
  collectedAt: string;
  companySize?: string;
  industry?: string;
  hrActiveText?: string;
};

export type ScoreExplanation = {
  kind: "strong" | "bonus" | "risk" | "hard-filter" | "pending";
  term: string;
  message: string;
};

export type ScoredJob = {
  job: JobListing;
  status: FilterStatus;
  score: number;
  strongMatches: string[];
  bonusMatches: string[];
  riskMatches: string[];
  explanations: ScoreExplanation[];
  reviewStatus: ReviewStatus;
};
