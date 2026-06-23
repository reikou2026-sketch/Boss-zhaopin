import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import type { ScoredJob } from "../../domain/types";
import { ResultDashboard } from "./ResultDashboard";

function makeJob(overrides: Partial<ScoredJob> & { id: string; title: string; description: string }): ScoredJob {
  return {
    status: "kept",
    score: 80,
    strongMatches: ["双休"],
    bonusMatches: [],
    riskMatches: [],
    reviewStatus: "unseen",
    explanations: [{ kind: "strong", term: "双休", message: `命中强匹配：${overrides.title}` }],
    ...overrides,
    job: {
      id: overrides.id,
      title: overrides.title,
      company: "示例科技",
      salary: "20-30K",
      location: "上海",
      experience: "3-5年",
      education: "本科",
      description: overrides.description,
      url: `https://example.test/jobs/${overrides.id}`,
      updatedAt: "2026-06-22T08:00:00.000Z",
      collectedAt: "2026-06-22T09:00:00.000Z",
      ...overrides.job,
    },
  };
}

const firstJob = makeJob({
  id: "job-1",
  title: "产品经理",
  description: "负责产品规划",
});

const secondJob = makeJob({
  id: "job-2",
  title: "增长运营",
  description: "负责增长实验",
});

describe("ResultDashboard", () => {
  it("selects the first job when items change from empty to populated", () => {
    const { rerender } = render(<ResultDashboard items={[]} />);

    expect(screen.getByText("选择一个岗位查看详情")).toBeInTheDocument();

    rerender(<ResultDashboard items={[firstJob, secondJob]} />);

    expect(screen.getByRole("heading", { name: "产品经理" })).toBeInTheDocument();
    expect(screen.getByText("负责产品规划")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /产品经理/ })).toHaveAttribute("aria-pressed", "true");
  });

  it("changes detail content when a different card is selected", async () => {
    const user = userEvent.setup();

    render(<ResultDashboard items={[firstJob, secondJob]} />);

    await user.click(screen.getByRole("button", { name: /增长运营/ }));

    expect(screen.getByRole("heading", { name: "增长运营" })).toBeInTheDocument();
    expect(screen.getByText("负责增长实验")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /增长运营/ })).toHaveAttribute("aria-pressed", "true");
  });

  it("toggles between card and table views", async () => {
    const user = userEvent.setup();

    render(<ResultDashboard items={[firstJob]} />);

    expect(screen.getByRole("button", { name: /产品经理/ })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "表格" }));

    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /产品经理/ })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "卡片" }));

    expect(screen.getByRole("button", { name: /产品经理/ })).toBeInTheDocument();
  });

  it("shows the empty-list fallback", () => {
    render(<ResultDashboard items={[]} />);

    expect(screen.getByText("采集 0")).toBeInTheDocument();
    expect(screen.getByText("选择一个岗位查看详情")).toBeInTheDocument();
  });
});
