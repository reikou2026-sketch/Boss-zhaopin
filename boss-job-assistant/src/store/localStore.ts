import { invoke } from "@tauri-apps/api/core";
import type { SearchRules } from "../domain/types";

export type SavedTask = {
  id: string;
  name: string;
  rules: SearchRules;
  createdAt: string;
};

type StoredTaskRow = {
  id: string;
  name: string;
  rules_json: string;
  created_at: string;
};

export async function saveTask(task: SavedTask): Promise<void> {
  await invoke("save_task", {
    request: {
      id: task.id,
      name: task.name,
      rules_json: JSON.stringify(task.rules),
      created_at: task.createdAt,
    },
  });
}

export async function listTasks(): Promise<SavedTask[]> {
  const rows = await invoke<StoredTaskRow[]>("list_tasks");
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    rules: JSON.parse(row.rules_json) as SearchRules,
    createdAt: row.created_at,
  }));
}
