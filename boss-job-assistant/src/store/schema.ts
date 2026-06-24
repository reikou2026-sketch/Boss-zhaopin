export const migrations = [
  `CREATE TABLE IF NOT EXISTS search_tasks (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    rules_json TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS job_listings (
    id TEXT PRIMARY KEY,
    task_id TEXT NOT NULL,
    job_json TEXT NOT NULL,
    score_json TEXT NOT NULL,
    review_status TEXT NOT NULL DEFAULT 'unseen',
    notes TEXT NOT NULL DEFAULT '',
    collected_at TEXT NOT NULL,
    FOREIGN KEY(task_id) REFERENCES search_tasks(id)
  )`,
];
