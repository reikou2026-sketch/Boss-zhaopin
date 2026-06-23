import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ScoredJob } from "../../domain/types";
import { ResultDashboard } from "./ResultDashboard";

type JobFixtureOverrides = Omit<Partial<ScoredJob>, "job"> & {
  id: string;
  title: string;
  description: string;
  job?: Partial<ScoredJob["job"]>;
};

function makeJob(overrides: JobFixtureOverrides): ScoredJob {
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
      url: `https://www.zhipin.com/job_detail/${overrides.id}.html`,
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

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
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

  it("shows export and original-page actions without auto applying", () => {
    render(<ResultDashboard items={[firstJob]} />);

    expect(screen.getByRole("button", { name: "导出 CSV" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "打开 Boss 招聘原页面" })).toHaveAttribute(
      "href",
      "https://www.zhipin.com/job_detail/job-1.html",
    );
  });

  it("downloads the current results as boss-jobs.csv", async () => {
    const user = userEvent.setup();
    const createObjectURL = vi.fn(() => "blob:boss-jobs");
    const revokeObjectURL = vi.fn();
    let clickedDownload = "";
    let clickedHref = "";
    vi.stubGlobal("URL", { ...URL, createObjectURL, revokeObjectURL });
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
      clickedDownload = this.download;
      clickedHref = this.href;
    });

    render(<ResultDashboard items={[firstJob]} />);

    await user.click(screen.getByRole("button", { name: "导出 CSV" }));

    expect(createObjectURL).toHaveBeenCalledWith(expect.any(Blob));
    expect(clickedDownload).toBe("boss-jobs.csv");
    expect(clickedHref).toBe("blob:boss-jobs");
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:boss-jobs");
  });

  it("shows the empty-list fallback", () => {
    render(<ResultDashboard items={[]} />);

    expect(screen.getByText("采集 0")).toBeInTheDocument();
    expect(screen.getByText("选择一个岗位查看详情")).toBeInTheDocument();
  });

  it("does not render unsafe job URLs as clickable links", async () => {
    const user = userEvent.setup();
    const unsafeJob = makeJob({
      id: "unsafe-job",
      title: "异常岗位",
      description: "链接需要人工回源确认",
      job: {
        url: "javascript:alert(1)",
      },
    });

    render(<ResultDashboard items={[unsafeJob]} />);

    expect(screen.queryByRole("link", { name: "打开 Boss 招聘原页面" })).not.toBeInTheDocument();
    expect(screen.getByText("原页面链接不可用")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "表格" }));

    expect(screen.queryByRole("link", { name: "打开" })).not.toBeInTheDocument();
    expect(screen.getByText("链接不可用")).toBeInTheDocument();
  });
});
