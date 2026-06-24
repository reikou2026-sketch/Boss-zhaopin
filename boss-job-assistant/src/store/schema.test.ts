import { describe, expect, it } from "vitest";
import { migrations } from "./schema";

describe("migrations", () => {
  it("creates tables for tasks, jobs, and review status", () => {
    const sql = migrations.join("\n");

    expect(sql).toContain("CREATE TABLE IF NOT EXISTS search_tasks");
    expect(sql).toContain("CREATE TABLE IF NOT EXISTS job_listings");
    expect(sql).toContain("review_status TEXT NOT NULL DEFAULT 'unseen'");
  });
});
