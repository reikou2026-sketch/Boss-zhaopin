import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TaskBuilder } from "./TaskBuilder";

describe("TaskBuilder", () => {
  it("submits per-search rules from user input", async () => {
    const onStart = vi.fn();
    const user = userEvent.setup();

    render(<TaskBuilder onStart={onStart} />);

    await user.type(screen.getByLabelText("任务名称"), "上海产品岗");
    await user.type(screen.getByLabelText("岗位关键词"), "产品经理");
    await user.type(screen.getByLabelText("城市"), "上海");
    await user.type(screen.getByLabelText("最低薪资 K"), "15");
    await user.clear(screen.getByLabelText("发布时间 N 天内"));
    await user.type(screen.getByLabelText("发布时间 N 天内"), "7");
    await user.type(screen.getByLabelText("强匹配词"), "双休， 周末双休");
    await user.type(screen.getByLabelText("排除词"), "大小周,外包");
    await user.type(screen.getByLabelText("加分词"), "近地铁,不加班");
    await user.click(screen.getByRole("button", { name: "开始搜索" }));

    expect(onStart).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "上海产品岗",
        rules: expect.objectContaining({
          keywords: ["产品经理"],
          city: "上海",
          minSalaryK: 15,
          publishWithinDays: 7,
          requiredTitleKeywords: ["产品经理"],
          strongMatchTerms: ["双休", "周末双休"],
          exclusionTerms: ["大小周", "外包"],
          bonusTerms: ["近地铁", "不加班"],
        }),
      }),
    );
  });

  it("submits null minimum salary for whitespace-only input", async () => {
    const onStart = vi.fn();
    const user = userEvent.setup();

    render(<TaskBuilder onStart={onStart} />);

    await user.type(screen.getByLabelText("最低薪资 K"), "   ");
    await user.click(screen.getByRole("button", { name: "开始搜索" }));

    expect(onStart).toHaveBeenCalledWith(
      expect.objectContaining({
        rules: expect.objectContaining({
          minSalaryK: null,
        }),
      }),
    );
  });

  it("submits null minimum salary for invalid numeric input", async () => {
    const onStart = vi.fn();
    const user = userEvent.setup();

    render(<TaskBuilder onStart={onStart} />);

    fireEvent.change(screen.getByLabelText("最低薪资 K"), { target: { value: "abc" } });
    await user.click(screen.getByRole("button", { name: "开始搜索" }));

    expect(onStart).toHaveBeenCalledWith(
      expect.objectContaining({
        rules: expect.objectContaining({
          minSalaryK: null,
        }),
      }),
    );
  });

  it("allows disabling the publish-time filter for a search", async () => {
    const onStart = vi.fn();
    const user = userEvent.setup();

    render(<TaskBuilder onStart={onStart} />);

    await user.clear(screen.getByLabelText("发布时间 N 天内"));
    await user.click(screen.getByRole("button", { name: "开始搜索" }));

    expect(onStart).toHaveBeenCalledWith(
      expect.objectContaining({
        rules: expect.objectContaining({
          publishWithinDays: null,
        }),
      }),
    );
  });
});
