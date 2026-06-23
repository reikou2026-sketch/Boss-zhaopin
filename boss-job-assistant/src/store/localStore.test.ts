import { invoke } from "@tauri-apps/api/core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SearchRules } from "../domain/types";
import { listTasks, saveTask } from "./localStore";

vi.mock("@tauri-apps/api/core", () => ({
  invoke: vi.fn(),
}));

const invokeMock = vi.mocked(invoke);

const rules: SearchRules = {
  keywords: ["前端", "React"],
  city: "上海",
  minSalaryK: 25,
  publishWithinDays: 7,
  requiredTitleKeywords: ["前端"],
  strongMatchTerms: ["TypeScript"],
  exclusionTerms: ["外包"],
  bonusTerms: ["Tauri"],
};

describe("localStore", () => {
  beforeEach(() => {
    invokeMock.mockReset();
  });

  it("saves tasks with snake_case request fields and JSON-stringified rules", async () => {
    invokeMock.mockResolvedValue(undefined);

    await saveTask({
      id: "task-1",
      name: "Frontend search",
      rules,
      createdAt: "2026-06-23T10:00:00.000Z",
    });

    expect(invokeMock).toHaveBeenCalledWith("save_task", {
      request: {
        id: "task-1",
        name: "Frontend search",
        rules_json: JSON.stringify(rules),
        created_at: "2026-06-23T10:00:00.000Z",
      },
    });
  });

  it("lists tasks by parsing rows and mapping snake_case fields to camelCase", async () => {
    invokeMock.mockResolvedValue([
      {
        id: "task-1",
        name: "Frontend search",
        rules_json: JSON.stringify(rules),
        created_at: "2026-06-23T10:00:00.000Z",
      },
    ]);

    await expect(listTasks()).resolves.toEqual([
      {
        id: "task-1",
        name: "Frontend search",
        rules,
        createdAt: "2026-06-23T10:00:00.000Z",
      },
    ]);
    expect(invokeMock).toHaveBeenCalledWith("list_tasks");
  });
});
