import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { JobCard } from "./JobCard";
import type { ScoredJob } from "../../domain/types";

const scoredJob: ScoredJob = {
  status: "kept",
  score: 70,
  strongMatches: ["双休"],
  bonusMatches: ["近地铁"],
  riskMatches: [],
  reviewStatus: "unseen",
  explanations: [{ kind: "strong", term: "双休", message: "命中强匹配：双休" }],
  job: {
    id: "job-1",
    title: "产品经理",
    company: "示例科技",
    salary: "18-25K",
    location: "上海",
    experience: "3-5年",
    education: "本科",
    description: "周末双休",
    url: "https://example.test/job/1",
    updatedAt: "2026-06-22T08:00:00.000Z",
    collectedAt: "2026-06-22T09:00:00.000Z",
  },
};

describe("JobCard", () => {
  it("shows core job fields and match tags", () => {
    render(<JobCard item={scoredJob} selected={false} onSelect={() => undefined} />);

    expect(screen.getByText("产品经理")).toBeInTheDocument();
    expect(screen.getByText("18-25K")).toBeInTheDocument();
    expect(screen.getByText("双休")).toBeInTheDocument();
    expect(screen.getByText("近地铁")).toBeInTheDocument();
  });

  it("selects the job and exposes pressed state for the card button", async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();

    render(<JobCard item={scoredJob} selected={true} onSelect={onSelect} />);

    const card = screen.getByRole("button", { name: /产品经理/ });
    expect(card).toHaveAttribute("type", "button");
    expect(card).toHaveAttribute("aria-pressed", "true");

    await user.click(card);

    expect(onSelect).toHaveBeenCalledOnce();
  });
});
