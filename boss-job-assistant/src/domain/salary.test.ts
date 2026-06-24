import { describe, expect, it } from "vitest";
import { parseMonthlySalaryK } from "./salary";

describe("parseMonthlySalaryK", () => {
  it("parses a common K salary range", () => {
    expect(parseMonthlySalaryK("12-18K")).toEqual({ minK: 12, maxK: 18 });
  });

  it("parses lowercase k and Chinese separators", () => {
    expect(parseMonthlySalaryK("15k 至 25k")).toEqual({ minK: 15, maxK: 25 });
  });

  it("returns null when salary is negotiable", () => {
    expect(parseMonthlySalaryK("薪资面议")).toBeNull();
  });
});
