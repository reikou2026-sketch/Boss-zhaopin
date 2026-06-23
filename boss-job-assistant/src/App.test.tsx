import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import App from "./App";

describe("App", () => {
  it("starts from a task builder and shows scored sample results after submit", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText("任务名称"), "上海产品岗");
    await user.type(screen.getByLabelText("岗位关键词"), "产品经理");
    await user.type(screen.getByLabelText("城市"), "上海");
    await user.type(screen.getByLabelText("强匹配词"), "双休");
    await user.click(screen.getByRole("button", { name: "开始搜索" }));

    expect(screen.getByText("采集 1")).toBeInTheDocument();
    expect(screen.getByText("保留 1")).toBeInTheDocument();
    expect(screen.getByText("匹配分 50")).toBeInTheDocument();
    expect(screen.getByText("命中强匹配：双休")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "打开 Boss 招聘原页面" })).toHaveAttribute(
      "href",
      "https://www.zhipin.com/job_detail/sample-1.html",
    );
  });
});
