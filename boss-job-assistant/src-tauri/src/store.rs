use rusqlite::{params, Connection};
use serde::{Deserialize, Serialize};
use std::sync::Mutex;

pub struct AppStore {
    connection: Mutex<Connection>,
}

#[derive(Debug, Deserialize)]
pub struct SaveTaskRequest {
    pub id: String,
    pub name: String,
    pub rules_json: String,
    pub created_at: String,
}

#[derive(Debug, Serialize)]
pub struct StoredTask {
    pub id: String,
    pub name: String,
    pub rules_json: String,
    pub created_at: String,
}

impl AppStore {
    pub fn new(path: &std::path::Path) -> rusqlite::Result<Self> {
        let connection = Connection::open(path)?;
        connection.execute_batch(
            "
            CREATE TABLE IF NOT EXISTS search_tasks (
              id TEXT PRIMARY KEY,
              name TEXT NOT NULL,
              rules_json TEXT NOT NULL,
              created_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS job_listings (
              id TEXT PRIMARY KEY,
              task_id TEXT NOT NULL,
              job_json TEXT NOT NULL,
              score_json TEXT NOT NULL,
              review_status TEXT NOT NULL DEFAULT 'unseen',
              notes TEXT NOT NULL DEFAULT '',
              collected_at TEXT NOT NULL,
              FOREIGN KEY(task_id) REFERENCES search_tasks(id)
            );
            ",
        )?;
        Ok(Self {
            connection: Mutex::new(connection),
        })
    }

    pub fn save_task(&self, request: SaveTaskRequest) -> rusqlite::Result<()> {
        let connection = self.connection.lock().expect("store lock poisoned");
        connection.execute(
            "INSERT OR REPLACE INTO search_tasks (id, name, rules_json, created_at) VALUES (?1, ?2, ?3, ?4)",
            params![request.id, request.name, request.rules_json, request.created_at],
        )?;
        Ok(())
    }

    pub fn list_tasks(&self) -> rusqlite::Result<Vec<StoredTask>> {
        let connection = self.connection.lock().expect("store lock poisoned");
        let mut statement = connection.prepare(
            "SELECT id, name, rules_json, created_at FROM search_tasks ORDER BY created_at DESC",
        )?;
        let rows = statement.query_map([], |row| {
            Ok(StoredTask {
                id: row.get(0)?,
                name: row.get(1)?,
                rules_json: row.get(2)?,
                created_at: row.get(3)?,
            })
        })?;

        rows.collect()
    }
}
