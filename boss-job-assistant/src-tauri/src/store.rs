use rusqlite::{params, Connection};
use serde::{Deserialize, Serialize};
use std::sync::Mutex;

pub struct AppStore {
    connection: Mutex<Connection>,
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::fs;
    use std::sync::atomic::{AtomicU64, Ordering};
    use std::time::{SystemTime, UNIX_EPOCH};

    static TEMP_STORE_COUNTER: AtomicU64 = AtomicU64::new(0);

    fn temp_store() -> (AppStore, std::path::PathBuf) {
        let unique = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .expect("system clock should be after unix epoch")
            .as_nanos();
        let sequence = TEMP_STORE_COUNTER.fetch_add(1, Ordering::Relaxed);
        let path = std::env::temp_dir().join(format!(
            "boss-job-assistant-store-{}-{unique}-{sequence}.sqlite",
            std::process::id(),
        ));
        let store = AppStore::new(&path).expect("store should initialize");

        (store, path)
    }

    fn task(id: &str, name: &str, created_at: &str) -> SaveTaskRequest {
        SaveTaskRequest {
            id: id.to_string(),
            name: name.to_string(),
            rules_json: format!(r#"{{"keywords":["{name}"]}}"#),
            created_at: created_at.to_string(),
        }
    }

    #[test]
    fn save_and_list_round_trips_task_fields() {
        let (store, path) = temp_store();
        let request = task("task-1", "Frontend", "2026-06-22T10:00:00.000Z");

        store.save_task(request).expect("task should save");

        let rows = store.list_tasks().expect("tasks should list");
        assert_eq!(rows.len(), 1);
        assert_eq!(rows[0].id, "task-1");
        assert_eq!(rows[0].name, "Frontend");
        assert_eq!(rows[0].rules_json, r#"{"keywords":["Frontend"]}"#);
        assert_eq!(rows[0].created_at, "2026-06-22T10:00:00.000Z");

        drop(store);
        let _ = fs::remove_file(path);
    }

    #[test]
    fn list_tasks_sorts_by_created_at_descending() {
        let (store, path) = temp_store();

        store
            .save_task(task("older", "Older", "2026-06-20T10:00:00.000Z"))
            .expect("older task should save");
        store
            .save_task(task("newer", "Newer", "2026-06-22T10:00:00.000Z"))
            .expect("newer task should save");

        let ids: Vec<String> = store
            .list_tasks()
            .expect("tasks should list")
            .into_iter()
            .map(|row| row.id)
            .collect();

        assert_eq!(ids, vec!["newer", "older"]);

        drop(store);
        let _ = fs::remove_file(path);
    }

    #[test]
    fn save_task_replaces_existing_task_by_id() {
        let (store, path) = temp_store();

        store
            .save_task(task("task-1", "Original", "2026-06-20T10:00:00.000Z"))
            .expect("original task should save");
        store
            .save_task(task("task-1", "Updated", "2026-06-23T10:00:00.000Z"))
            .expect("updated task should replace original");

        let rows = store.list_tasks().expect("tasks should list");
        assert_eq!(rows.len(), 1);
        assert_eq!(rows[0].id, "task-1");
        assert_eq!(rows[0].name, "Updated");
        assert_eq!(rows[0].rules_json, r#"{"keywords":["Updated"]}"#);
        assert_eq!(rows[0].created_at, "2026-06-23T10:00:00.000Z");

        drop(store);
        let _ = fs::remove_file(path);
    }

    #[test]
    fn job_listings_reject_missing_task_id() {
        let (store, path) = temp_store();
        let connection = store.connection.lock().expect("store lock should not be poisoned");
        let foreign_keys_enabled: i64 = connection
            .query_row("PRAGMA foreign_keys", [], |row| row.get(0))
            .expect("foreign key pragma should be readable");

        assert_eq!(foreign_keys_enabled, 1);

        let result = connection.execute(
            "INSERT INTO job_listings (id, task_id, job_json, score_json, collected_at) VALUES (?1, ?2, ?3, ?4, ?5)",
            params![
                "job-1",
                "missing-task",
                "{}",
                "{}",
                "2026-06-23T10:00:00.000Z"
            ],
        );

        assert!(result.is_err(), "foreign key violation should fail");

        drop(connection);
        drop(store);
        let _ = fs::remove_file(path);
    }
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
            PRAGMA foreign_keys = ON;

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
