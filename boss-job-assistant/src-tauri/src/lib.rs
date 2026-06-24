mod store;

use store::{AppStore, SaveTaskRequest, StoredTask};
use tauri::Manager;

#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {name}! You've been greeted from Rust!")
}

#[tauri::command]
fn save_task(store: tauri::State<'_, AppStore>, request: SaveTaskRequest) -> Result<(), String> {
    store.save_task(request).map_err(|error| error.to_string())
}

#[tauri::command]
fn list_tasks(store: tauri::State<'_, AppStore>) -> Result<Vec<StoredTask>, String> {
    store.list_tasks().map_err(|error| error.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            let data_dir = app.path().app_data_dir()?;
            std::fs::create_dir_all(&data_dir)?;
            let store_path = data_dir.join("boss-job-assistant.sqlite");
            app.manage(AppStore::new(&store_path)?);
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![greet, save_task, list_tasks])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
