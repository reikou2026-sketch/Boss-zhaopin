export type SalaryRangeK = {
  minK: number;
  maxK: number;
};

export function parseMonthlySalaryK(rawSalary: string): SalaryRangeK | null {
  const normalized = rawSalary.normalize("NFKC").replace(/\s+/g, "").toLowerCase();
  const match = normalized.match(/(\d+(?:\.\d+)?)k?(?:-|~|至|到)(\d+(?:\.\d+)?)k/);

  if (!match) {
    return null;
  }

  return {
    minK: Number(match[1]),
    maxK: Number(match[2]),
  };
}
